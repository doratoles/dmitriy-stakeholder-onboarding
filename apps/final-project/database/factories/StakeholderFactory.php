<?php

namespace Database\Factories;

use App\Models\Organization;
use App\Models\Stakeholder;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class StakeholderFactory extends Factory
{
    protected $model = Stakeholder::class;

    public function definition(): array
    {
        return [
            'organization_id' => Organization::factory(),
            'owner_id' => User::factory(),
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'role' => fake()->randomElement(Stakeholder::ROLES),
            'influence' => fake()->numberBetween(1, 5),
            'active' => fake()->boolean(80),
            'notes' => fake()->sentence(),
        ];
    }
}
