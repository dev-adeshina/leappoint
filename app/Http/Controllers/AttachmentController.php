<?php

namespace App\Http\Controllers;

use App\Models\Attachment;
use App\Models\Message;
use App\Support\AuditLogger;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AttachmentController extends Controller
{
    use AuthorizesRequests;

    /**
     * Download (or inline-preview images) an attachment the user is
     * allowed to see. Admin access to message attachments is audited,
     * mirroring audited conversation viewing in support.
     */
    public function download(Request $request, Attachment $attachment): StreamedResponse
    {
        $this->authorize('view', $attachment);

        $disk = Storage::disk($attachment->disk);

        abort_unless($disk->exists($attachment->path), 404);

        $user = $request->user();

        if ($user !== null && $user->isAdmin() && $attachment->attachable instanceof Message) {
            AuditLogger::log($user, 'Downloaded message attachment', $attachment, [
                'subject_label' => $attachment->original_name,
                'conversation_id' => $attachment->attachable->conversation_id,
                'attachment_id' => $attachment->id,
            ]);
        }

        if ($request->boolean('inline') && $attachment->isImage()) {
            return $disk->response($attachment->path, $attachment->original_name, [
                'Content-Type' => $attachment->mime_type,
                'Content-Disposition' => 'inline; filename="'.str_replace('"', '', $attachment->original_name).'"',
            ]);
        }

        return $disk->download($attachment->path, $attachment->original_name);
    }
}
