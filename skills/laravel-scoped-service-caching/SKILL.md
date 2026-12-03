---
name: laravel-scoped-service-caching
description: >-
  Use this skill when optimizing Laravel services that read config, cache, or external
  API snapshots repeatedly within a single request (fixing N+1 cache/DB spans), persisting
  API snapshots across cache flushes, or revalidating stale caches in background jobs.
---

# Laravel Scoped Service Caching & N+1 Prevention

Eliminate repeated `app_configs` and `cache` table queries inside loops and keep external API data resilient across cache flushes.

## Core Patterns

1. **Request-Scoped Memoization (`$this->app->scoped(...)`)**
   - Register read-heavy services (e.g., exchange rates, feature flags, game metadata) with `$this->app->scoped(MyService::class)` in `AppServiceProvider`.
   - Store loaded DB config and cache snapshots in private instance properties (`?array $snapshotCache = null`, `bool $configLoaded = false`) so repeated calls in a single HTTP request hit PHP memory (0 extra SQL/cache queries).
   - Provide `flushMemoryCache(bool $syncContainer = true): void` and call it on every write/mutation; when `$syncContainer` is true, also flush `app(self::class)` if a separate instance was instantiated with `new`.

2. **Two-Tier Persistent API Snapshots**
   - Store external API snapshots in **both** `Cache::put($key, $payload, $ttl)` and a durable DB row (`app_configs`).
   - On cache miss, rehydrate from DB before calling the external API.
   - If both cache and DB are empty (first boot outside unit tests), perform one lazy fetch guarded by a 10-minute cooldown cache key so offline outages never block every request.
   - When an API key is optional, support a keyless open fallback endpoint.

3. **Live Normalization on Stored JSON**
   - When Eloquent models store derived pricing/rates in JSON columns, normalize them on read via an Eloquent `Attribute` accessor using the scoped memoized service so historical rows reflect live rates with 0 extra queries.

4. **Background Cache Revalidation on Model Events**
   - In `AppServiceProvider::boot()`, listen to `Model::saved` and dispatch a queued refresh job (guarded by a `Cache::add` lock + `wasChanged()` check) instead of blocking the user's HTTP request.

## Reference Blueprint

- **Scoped Service Template:** [ScopedSnapshotService.php](./examples/ScopedSnapshotService.php)

## Verification

1. Write a PHPUnit test using `DB::enableQueryLog()` calling the service 25+ times in a loop and asserting total SQL queries `<= 2`.
2. Write a test flushing `Cache::flush()` and asserting the service rehydrates from DB without hitting the external API.
3. Run `php artisan test` on the service and repository test suites.
