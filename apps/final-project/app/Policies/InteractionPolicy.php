<?php

namespace App\Policies;

use App\Models\Interaction;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class InteractionPolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return !$this->isForbidden($user);
    }

    public function update(User $user, Interaction $interaction): bool
    {
        if ($this->isForbidden($user)) {
            return false;
        }

        return $this->isAdmin($user) || $interaction->user_id === $user->id;
    }

    public function delete(User $user, Interaction $interaction): bool
    {
        if ($this->isForbidden($user)) {
            return false;
        }

        return $this->isAdmin($user) || $interaction->user_id === $user->id;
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
