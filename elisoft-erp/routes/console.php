<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('agreements:check-expiring')->dailyAt('01:00');
Schedule::command('agreements:activate-scheduled')->dailyAt('01:30');

