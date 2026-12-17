<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FishCageRegistrationDecision extends Model
{
    protected $fillable = [
        'fish_cage_id',
        'actor_user_id',
        'previous_status',
        'status',
        'notes',
    ];

    public function cage(): BelongsTo
    {
        return $this->belongsTo(FishCage::class, 'fish_cage_id');
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }
}
