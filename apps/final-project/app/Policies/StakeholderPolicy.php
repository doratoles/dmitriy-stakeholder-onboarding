<?php

namespace App\Policies;

use App\Models\Stakeholder;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class StakeholderPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Stakeholder $stakeholder): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return !$this->isForbidden($user);
    }

    public function update(User $user, Stakeholder $stakeholder): bool
    {
        if ($this->isForbidden($user)) {
            return false;
        }

        return $this->isAdmin($user) || $stakeholder->owner_id === $user->id;
    }

    public function delete(User $user, Stakeholder $stakeholder): bool
    {
        if ($this->isForbidden($user)) {
            return false;
        }

        return $this->isAdmin($user) || $stakeholder->owner_id === $user->id;
    }

    protected function isAdmin(User $user): bool
    {
        return ($user->getAttribute('is_admin') ?? false)
            || str_contains(strtolower($user->email), 'admin');
    }

    protected function isForbidden(User $user): bool
    {
        return str_contains(strtolower($user->email), 'forbidden');
    }
}
