<?php

namespace Database\Factories;

use App\Models\Interaction;
use App\Models\Stakeholder;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class InteractionFactory extends Factory
{
    protected $model = Interaction::class;

    public function definition(): array
    {
        return [
            'stakeholder_id' => Stakeholder::factory(),
            'user_id' => User::factory(),
            'type' => fake()->randomElement(Interaction::TYPES),
            'occurred_at' => fake()->dateTimeBetween('-45 days', 'now', 'Europe/Kyiv'),
            'summary' => fake()->paragraph(),
        ];
    }
}
