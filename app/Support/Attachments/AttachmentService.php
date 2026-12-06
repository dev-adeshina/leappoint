<?php

namespace App\Support\Attachments;

use App\Models\Attachment;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Stores uploaded files on the private disk and records them against
 * their attachable (a chat message or a case milestone).
 */
class AttachmentService
{
    public const DISK = 'local';

    public const MAX_KILOBYTES = 10240;

    /**
     * @return array<int, string>
     */
    public static function allowedMimeTypes(): array
    {
        return [
            'application/pdf',
            'image/png',
            'image/jpeg',
            'image/webp',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain',
        ];
    }

    /**
     * Validation rules for an uploaded attachment file field.
     *
     * @return array<int, mixed>
     */
    public static function validationRules(): array
    {
        return [
            'file',
            'max:'.self::MAX_KILOBYTES,
            'mimetypes:'.implode(',', self::allowedMimeTypes()),
        ];
    }

    public function store(UploadedFile $file, Model $attachable, User $uploader): Attachment
    {
        $extension = $file->guessExtension() ?? 'bin';
        $filename = Str::uuid().'.'.$extension;

        Storage::disk(self::DISK)->putFileAs('attachments', $file, $filename);

        return Attachment::query()->create([
            'attachable_type' => $attachable->getMorphClass(),
            'attachable_id' => $attachable->getKey(),
            'uploaded_by_user_id' => $uploader->id,
            'disk' => self::DISK,
            'path' => 'attachments/'.$filename,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => $file->getMimeType() ?? 'application/octet-stream',
            'size_bytes' => $file->getSize(),
        ]);
    }
}
