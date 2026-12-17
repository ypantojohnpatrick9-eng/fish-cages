<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FishCageInspection extends Model
{
    protected $table = 'fish_cage_inspections';

    protected $fillable = [
        'inspection_code',
        'fish_cage_id',
        'assigned_inspector_id',
        'created_by',
        'completed_by',
        'scheduled_date',
        'completed_at',
        'status',
        'findings',
        'observations',
        'recommendations',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_date' => 'date',
            'completed_at' => 'datetime',
        ];
    }

    public function cage(): BelongsTo
    {
        return $this->belongsTo(FishCage::class, 'fish_cage_id');
    }

    public function inspector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_inspector_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function completer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'completed_by');
    }
}
