<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FishCageMonitoringRecord extends Model
{
    protected $table = 'fish_cage_monitoring_records';

    protected $fillable = [
        'fish_cage_id',
        'recorded_by',
        'monitoring_date',
        'fish_species',
        'estimated_population',
        'fish_condition',
        'water_condition',
        'feed_information',
        'mortality_observations',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'monitoring_date' => 'date',
            'estimated_population' => 'integer',
        ];
    }

    public function cage(): BelongsTo
    {
        return $this->belongsTo(FishCage::class, 'fish_cage_id');
    }

    public function recorder(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }
}
