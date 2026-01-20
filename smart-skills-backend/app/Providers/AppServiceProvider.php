<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Services\RecommandationService;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(RecommandationService::class, function ($app) {
            return new RecommandationService();
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
