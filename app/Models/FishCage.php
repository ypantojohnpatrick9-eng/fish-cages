<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FishCage extends Model
{
    use HasFactory;

    protected $fillable = [
        'cage_code',
        'owner_user_id',
        'owner_name',
        'contact',
        'barangay',
        'location',
        'latitude',
        'longitude',
        'cage_type',
        'species',
        'dimensions',
        'registration_date',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'registration_date' => 'date',
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function registrationDecisions(): HasMany
    {
        return $this->hasMany(FishCageRegistrationDecision::class, 'fish_cage_id');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(FishCageDocument::class, 'fish_cage_id');
    }

    public function monitoringRecords(): HasMany
    {
        return $this->hasMany(FishCageMonitoringRecord::class, 'fish_cage_id');
    }

    public function inspections(): HasMany
    {
        return $this->hasMany(FishCageInspection::class, 'fish_cage_id');
    }
}
