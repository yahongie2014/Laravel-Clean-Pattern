---
name: laravel-reusable-services-and-n-plus-one
description: >-
  Use this skill when designing reusable, single-responsibility Laravel Services
  (app/Services/*Service.php) and auditing or preventing N+1 SQL and cache queries
  across controllers, repositories, jobs, and Filament resources.
---

# Reusable Laravel Services & N+1 Query Prevention

Design composable, stateless/scoped services and enforce zero N+1 SQL or cache queries across the entire application.

## Reusable Service Design (`app/Services/`)

1. **Single Responsibility & Constructor DI**
   - Each service owns one cohesive capability (e.g., `ExchangeRateService`, `GameSizeService`, `AuthSecurityService`, `AdminNotificationService`).
   - Inject collaborators (repositories, other services) via constructor promotion instead of scattering `new Service()` calls.
2. **Choose the Right Container Lifetime (`AppServiceProvider::register()`)**
   - `scoped`: Services that memoize per-request state (exchange rates, feature flags, pricing lookups) — automatically reset between HTTP requests and Octane/queue workers.
   - `singleton`: Pure stateless helpers with immutable config.
   - `bind`: Stateful or per-call instances.
3. **Reusable Cross-Cutting Helpers**
   - Extract repeated side effects (e.g., notifying all active admins via `AdminNotificationService::notifyAll(...)`) into a dedicated service with clean named parameters and internal table/schema guards so callers stay one-liners.

## Strict N+1 Prevention Checklist

1. **Enforce Lazy-Loading Detection Outside Production**
   - In `AppServiceProvider::boot()`:
     ```php
     Model::preventLazyLoading(! app()->isProduction());
     ```
2. **Eager-Load Relations & Counts Upfront**
   - Use `->with(['owner:id,name', 'renter:id,name'])` with explicit column selection.
   - Use `->withCount('games as live_games_count')` instead of calling `$model->games()->count()` inside loops or serializers.
3. **Batch Cache & Lookup Reads**
   - Replace per-item `Cache::get("item_$id")` inside loops with `Cache::many($keys)` (1 round-trip instead of N).
   - For DB lookups across a list of IDs, fetch once with `whereIn('id', $ids)->get()->keyBy('id')`.
4. **Chunk Bulk Writes**
   - Use `upsert()` or chunked `insert()` (`array_chunk($rows, 100)`) instead of `Model::create()` inside loops.

## Verification

1. Enable `DB::enableQueryLog()` in a PHPUnit test, execute the endpoint/service over 20+ records, and assert `count(DB::getQueryLog())` stays constant ($O(1)$ queries, not $O(N)$).
2. Run the full feature & unit test suite with `Model::preventLazyLoading(true)` active.
