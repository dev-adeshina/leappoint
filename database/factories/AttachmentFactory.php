<?php

namespace Database\Factories;

use App\Models\Attachment;
use App\Models\Message;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Storage;

/**
 * @extends Factory<Attachment>
 */
class AttachmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->word().'.pdf';
        $path = 'attachments/testing/'.$name;
        Storage::disk('local')->put($path, '%PDF-1.4 test fixture');

        return [
            'attachable_type' => Message::class,
            'attachable_id' => Message::factory(),
            'uploaded_by_user_id' => User::factory(),
            'disk' => 'local',
            'path' => $path,
            'original_name' => $name,
            'mime_type' => 'application/pdf',
            'size_bytes' => 21,
        ];
    }
}
