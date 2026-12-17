<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AbacPolicy extends Model
{
    protected $fillable = ['name', 'description', 'effect', 'enabled', 'conditions'];

    protected function casts(): array
    {
        return [
            'enabled' => 'boolean',
            'conditions' => 'array',
        ];
    }
}
