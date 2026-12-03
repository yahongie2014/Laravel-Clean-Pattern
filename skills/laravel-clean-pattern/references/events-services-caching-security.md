# Events, Reusable Services, Scoped Caching, N+1, Auth Hardening & Local Packages

## 1. Events & Real-Time Broadcasting (`app/Events/`)

- Use `ShouldBroadcastNow` for latency-sensitive UI updates (chat, notifications, presence) or `ShouldBroadcast` for queued fan-out.
- Define explicit `broadcastAs(): string` and minimal `broadcastWith(): array` payloads on `PrivateChannel('user.' . $recipientId)` authorized in `routes/channels.php`.
- Wrap non-critical broadcasts in `try { event(...); } catch (Throwable $e) { Log::warning(...); }` so socket outages never break HTTP writes.
- Keep `Model::saved` hooks non-blocking: check `$model->wasRecentlyCreated || $model->wasChanged([...])` and dispatch queued jobs guarded by `Cache::add($lockKey, true, $ttl)`.

## 2. Reusable Services & N+1 Prevention (`app/Services/`)

- Keep each service single-responsibility with constructor DI (`AdminNotificationService`, `ExchangeRateService`, `GameSizeService`, `AuthSecurityService`).
- Enforce `Model::preventLazyLoading(! app()->isProduction())` in `AppServiceProvider::boot()`.
- Eager-load relations (`->with(['owner:id,name'])`) and counts (`->withCount('games as live_games_count')`).
- Batch cache reads with `Cache::many($keys)` and bulk DB lookups with `whereIn(...)->get()->keyBy('id')`.
- Chunk bulk writes via `upsert()` or `array_chunk($rows, 100)`.

## 3. Request-Scoped Caching & Persistent Snapshots

- Bind read-heavy config/rate services with `$this->app->scoped(MyService::class)`.
- Memoize config & snapshots in instance properties per request, and provide `flushMemoryCache(bool $syncContainer = true)` to keep `app(self::class)` in sync on writes.
- Persist external API snapshots to **both** `Cache` and `app_configs` (survives `cache:clear`), with a 10-minute cooldown lazy-fetch on first miss outside unit tests.
- See [../examples/ScopedSnapshotService.php](../examples/ScopedSnapshotService.php).

## 4. Auth Security Hardening (`config/auth_security.php`, `AuthSecurityService`)

- Track login/OTP failures across **all** linked identifiers simultaneously (`user_id`, normalized `phone`, lowercased `email`).
- Escalate progressively: CAPTCHA challenge (`turnstile`/`hcaptcha`/`recaptcha`/`log`) → `429` lockout with `Retry-After`.
- Layer `RateLimiter` rules in `AppServiceProvider`: per-IP + per-normalized-phone limits (`10/min/IP` + `5/min` & `20/hr` per phone).
- Authenticated password changes (`PATCH /api/v1/auth/password`) verify `Hash::check($current, $user->password)` and throttle with `auth-login`.

## 5. First-Party Local Composer Packages (`packages/<vendor>/<name>`)

- Extract unmaintained dependencies into `packages/<vendor>/<name>/` with PSR-4 autoloading, `extra.laravel.providers`, and a root `composer.json` `path` repository (`"symlink": true`).
- Remove all old vendor imports and verify `vendor/<old-vendor>` is gone.
