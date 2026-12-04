<?php

namespace Database\Seeders;

use App\Models\Interaction;
use App\Models\Organization;
use App\Models\Stakeholder;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $demoUser = User::factory()->create([
            'name' => 'Demo Manager',
            'email' => 'manager@tracker.test',
            'password' => bcrypt('password123'),
        ]);

        $adminUser = User::factory()->create([
            'name' => 'System Admin',
            'email' => 'admin@tracker.test',
            'password' => bcrypt('password123'),
        ]);

        $orgs = [
            Organization::create(['name' => 'TechVision Studio', 'domain' => 'techvision.com']),
            Organization::create(['name' => 'Nova Logistics Group', 'domain' => 'novalogistics.com']),
            Organization::create(['name' => 'CoreDev Solutions', 'domain' => 'coredev.com']),
        ];

        foreach ($orgs as $org) {
            $stakeholders = Stakeholder::factory()->count(4)->create([
                'organization_id' => $org->id,
                'owner_id' => $demoUser->id,
            ]);

            foreach ($stakeholders as $sh) {
                Interaction::factory()->count(2)->create([
                    'stakeholder_id' => $sh->id,
                    'user_id' => $demoUser->id,
                ]);
            }
        }
    }
}
