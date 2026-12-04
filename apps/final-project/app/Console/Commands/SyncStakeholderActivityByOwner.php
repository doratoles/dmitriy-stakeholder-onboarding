<?php

namespace App\Console\Commands;

use App\Models\Stakeholder;
use Illuminate\Console\Command;

class SyncStakeholderActivityByOwner extends Command
{
    protected $signature = 'stakeholders:sync-activity';

    protected $description = 'Set stakeholder active=false when owner is offline for more than 5 minutes';

    public function handle(): int
    {
        $cutoff = now('Europe/Kyiv')->subMinutes(5);

        Stakeholder::query()
            ->where('active', true)
            ->whereHas('owner', function ($query) use ($cutoff) {
                $query->where(function ($q) use ($cutoff) {
                    $q->whereNull('last_seen_at')
                        ->orWhere('last_seen_at', '<', $cutoff);
                });
            })
            ->update(['active' => false]);

        return self::SUCCESS;
    }
}
