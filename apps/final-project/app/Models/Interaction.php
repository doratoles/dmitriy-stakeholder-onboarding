<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Interaction extends Model
{
    use HasFactory;

    public const TYPES = [
        'Meeting',
        'Call',
        'Email',
        'Workshop',
        'Note',
    ];

    protected $fillable = [
        'stakeholder_id',
        'user_id',
        'type',
        'occurred_at',
        'summary',
    ];

    protected function casts(): array
    {
        return [
            'occurred_at' => 'datetime',
            'stakeholder_id' => 'integer',
            'user_id' => 'integer',
        ];
    }

    public function stakeholder(): BelongsTo
    {
        return $this->belongsTo(Stakeholder::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
