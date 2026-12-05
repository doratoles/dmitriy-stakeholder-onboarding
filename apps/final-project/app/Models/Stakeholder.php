<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Stakeholder extends Model
{
    use HasFactory;

    public const ROLES = [
        'Замовник / Клієнт',
        'Product Manager',
        'Tech Lead / Розробник',
        'Інвестор',
        'Бізнес-аналітик',
    ];

    protected $fillable = [
        'organization_id',
        'owner_id',
        'name',
        'email',
        'role',
        'influence',
        'active',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'organization_id' => 'integer',
            'owner_id' => 'integer',
            'influence' => 'integer',
            'active' => 'boolean',
        ];
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function interactions(): HasMany
    {
        return $this->hasMany(Interaction::class)->orderByDesc('occurred_at');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('active', true);
    }

    public function scopeOrderedByInfluence(Builder $query): Builder
    {
        return $query->orderByDesc('influence');
    }
}
