<?php

namespace App\Models;

use Database\Factories\ProviderApplicationFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $applicant_user_id
 * @property int|null $provider_account_id
 * @property string $business_name
 * @property string $provider_type
 * @property string $contact_name
 * @property string $email
 * @property string|null $phone
 * @property string|null $location
 * @property array<int, string>|null $destinations
 * @property array<int, string>|null $languages
 * @property string|null $hours
 * @property string $services_summary
 * @property string|null $details
 * @property string $status
 */
class ProviderApplication extends Model
{
    /** @use HasFactory<ProviderApplicationFactory> */
    use HasFactory;

    public const STATUS_PENDING = 'pending';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_INFO_REQUESTED = 'info_requested';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'destinations' => 'array',
            'languages' => 'array',
            'reviewed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function applicant(): BelongsTo
    {
        return $this->belongsTo(User::class, 'applicant_user_id');
    }

    /** @return BelongsTo<ProviderAccount, $this> */
    public function providerAccount(): BelongsTo
    {
        return $this->belongsTo(ProviderAccount::class);
    }

    /** @return BelongsTo<User, $this> */
    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }
}
