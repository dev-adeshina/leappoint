<?php

namespace App\Models;

use Database\Factories\ProviderMemberFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * @property int $id
 * @property int $provider_account_id
 * @property int $user_id
 * @property string $role
 * @property string $status
 */
class ProviderMember extends Model
{
    /** @use HasFactory<ProviderMemberFactory> */
    use HasFactory;

    public const ROLE_OWNER = 'owner';

    public const ROLE_CASE_MANAGER = 'case_manager';

    public const ROLE_ADVISOR = 'advisor';

    protected $guarded = [];

    /** @return BelongsTo<ProviderAccount, $this> */
    public function providerAccount(): BelongsTo
    {
        return $this->belongsTo(ProviderAccount::class);
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
