---
name: laravel-clean-pattern
description: >-
  Master Laravel Clean Architecture skill grounded in SOLID principles and Design Patterns.
  Use when creating, refactoring, or auditing Laravel APIs and backend features using SOLID
  (SRP, OCP, LSP, ISP, DIP), Repository, Strategy, Decorator, Pipeline, Action, Factory/DTO,
  Observer/Events, Centralized API Responses, Backed Enums, FormRequests, API Resources,
  Reusable Services, Scoped Caching & N+1 Prevention, Auth Security Hardening, Multi-Language
  Locale Middleware (default en/ar), Security Headers, AES-256-GCM Encrypted Browser Responses,
  Postman Collections for APIs, and Local Composer Packages.
---

# Laravel Clean Pattern — Unified Master Skill

A single, self-contained production architecture playbook for Laravel 12+ / PHP 8.3+ APIs. Enforces **SOLID principles**, pragmatic **Design Patterns**, thin controllers, typed contracts, zero N+1 queries, full `en`/`ar` multi-language localization, hardened auth & middleware security, AES-256-GCM response encryption, and automated Postman collections.

---

## 1. SOLID Principles & Design Patterns

Every Laravel feature, service, repository, and refactor MUST follow **SOLID** and select the right pattern without speculative over-abstraction:

### SOLID in Laravel
- **S — Single Responsibility (SRP):** One reason to change per class — `FormRequest` (normalize & validate), `Controller` (HTTP orchestration), `Repository` (persistence/queries/transactions), `Service` / `Action` (domain workflow), `JsonResource` (serialization). Never build "God" controllers, models, or services.
- **O — Open/Closed (OCP):** Extend varying behaviors (payment gateways, pricing tiers, notification channels, exporters, filter pipelines) via interfaces + **Strategy**, **Decorator**, or Laravel **`Pipeline`** bindings instead of growing `if/elseif` or `switch` chains.
- **L — Liskov Substitution (LSP):** Every implementation of a contract MUST honor parameter types, return types, nullability, and exceptions. Never branch on concrete types with `instanceof` or throw "not supported" stubs.
- **I — Interface Segregation (ISP):** Prefer small, role-focused contracts (e.g., splitting `ReaderInterface` / `WriterInterface`) over fat multi-domain interfaces.
- **D — Dependency Inversion (DIP):** High-level controllers and services depend on `Contracts\*Interface` via `private readonly` constructor promotion, bound in `AppServiceProvider::register()`. Avoid Service Locator (`app(...)`) inside domain logic.

### Core Design Patterns Selection Matrix

| Scenario | Pattern | SOLID |
| :--- | :--- | :--- |
| Persistence & transactions | **Repository** (`app/Repositories/Contracts/*Interface.php`) | SRP, DIP |
| Swappable algorithms/providers | **Strategy** + `$this->app->tag([...])` Resolver | OCP, DIP |
| Caching/logging around a repo | **Decorator** wrapping `*Interface` | SRP, OCP |
| Multi-step filtering/checkout | **Pipeline** (`Illuminate\Pipeline\Pipeline`) | SRP, OCP |
| Decoupled side effects | **Observer / Events** (`DB::afterCommit` + queued `Job`) | SRP, OCP |
| Multi-repo single use case | **Action** (`final readonly class` in `app/Actions/`) | SRP |
| Typed inputs & invariants | **Readonly DTO** (`FormRequest::toDto()`) & **Value Object** (`Money`) | SRP, LSP |
| Fat interface with unused methods | **Segregated Interfaces** | ISP, LSP |

- **Blueprint:** [StrategyAndDecoratorTemplate.php](./examples/StrategyAndDecoratorTemplate.php)

---

## 2. 5-Layer Clean Architecture & Repository Pattern

Every backend feature flows through 5 strict layers:

1. **FormRequest (`app/Http/Requests/**`)** — Input normalization & validation.
2. **Thin Controller (`app/Http/Controllers/**`)** — HTTP orchestration only.
3. **Repository (`app/Repositories/Contracts/*Interface.php` + `app/Repositories/*Repository.php`)** — Persistence, eager loading, and locking.
4. **Reusable Services & Actions (`app/Services/*Service.php`, `app/Actions/*Action.php`)** — Cohesive domain logic & caching.
5. **API Resource & Response (`app/Http/Resources/*Resource.php` + `App\Support\ApiResponse`)** — Typed JSON contracts.

### Repository Rules
- Bind every interface in `AppServiceProvider::register()`: `$this->app->bind(DomainRepositoryInterface::class, DomainRepository::class);`.
- **NEVER** call `Model::query()`, `Model::where()`, `Model::find()`, `Model::create()`, `DB::transaction()`, or `Schema::hasTable()` inside any controller.
- Wrap multi-step state transitions in `DB::transaction(...)` with `->lockForUpdate()` inside the repository and return structured results (`['code' => 200, 'model' => $m]` or `['code' => 422, 'message' => __('messages.*')]`).
- **Blueprint:** [RepositoryTemplate.php](./examples/RepositoryTemplate.php)

---

## 3. Centralized API Responses & Full Multi-Language Translation (Default `en` / `ar`)

### Centralized JSON Responses
All endpoints MUST return JSON through `App\Support\ApiResponse` ([ApiResponse.php](./examples/ApiResponse.php)) and base `Controller` helpers:
- `jsonSuccess(mixed $data = null, ?string $message = null, int $status = 200, array $extra = [], bool $includeData = true)`
- `jsonCreated(mixed $data = null, ?string $message = null, array $extra = [])`
- `jsonOk(array $payload = [], int $status = 200)`
- `jsonError(string $message, int $status = 422, mixed $data = null, array $extra = [])`
- `jsonUnauthorized(...)` / `jsonForbidden(...)` / `jsonNotFound(...)`
- **0 raw `response()->json()` calls** in `app/Http/Controllers/**` and `app/Services/**`.

### Full Multi-Language Policy (Default `en` / `ar`)
- Every project MUST ship with **`en`** (LTR fallback) and **`ar`** (RTL) fully translated in `lang/en/messages.php`, `lang/ar/messages.php`, and `lang/ar/validation.php`.
- **NEVER** hardcode user-facing English or Arabic strings in Controllers, Services, Repositories, FormRequests (`messages()`/`attributes()`), API Resources, Backed Enum `label()` methods, Notifications, Mailables, or Exceptions — always use `__('messages.<key>', [...])`.
- Maintain **100% key & placeholder parity** (`:name`, `:count`, `:seconds`) across `en` and `ar` (and any additional locales), verified with `audit-translations.cjs`.

---

## 4. Backed Enums, FormRequests & API Resources

### Backed Enums (`app/Enums/`)
- Use PHP 8.1+ Backed Enums (`enum Status: string`, `enum PriceTier: int`) instead of magic strings.
- Provide localized `label(): string` (`__('messages.*')`), `color(): string`, `icon(): string`, `options(): array`, and safe `fromCode(?string $code): ?self` (`strtoupper(trim(...))` + `self::tryFrom(...)`).
- For live API-updated values (e.g., `Currency::egpRate()`), delegate to a request-scoped service (`app(ExchangeRateService::class)->egpPerUnit($this->value)`) while keeping a terminal static fallback (`defaultEgpRate(): float`) to prevent circular recursion.
- Cast enum columns in Eloquent `casts()` and validate inputs with `Rule::enum(MyEnum::class)`.

### FormRequests (`app/Http/Requests/**`)
- Never call `$request->validate(...)` inline in controllers.
- Normalize inputs in `prepareForValidation()` (trim strings, lowercase emails, uppercase codes, strip non-digits from OTPs).
- Use array syntax for rules (`['required', 'string', 'min:8', 'confirmed', 'different:current_password']`).
- For bearer-token routes, resolve the user in `authorize()` and expose `authenticatedUser(): User` (and optional `toDto()`).

### API Resources (`app/Http/Resources/*Resource.php`)
- Never return raw Eloquent models directly.
- Cast scalars explicitly (`(int)`, `(float)`, `(bool)`, `?string`) and format dates with `->toIso8601String()`.
- Always use `$this->whenLoaded('relation', ...)` and `$this->whenCounted('games')` to prevent lazy-loading N+1 queries.
- Guard private fields (payment handles, tokens, credentials) with `$this->when($isOwner, ...)` or `$this->mergeWhen(...)`.

---

## 5. Events, Reusable Services, Scoped Caching & N+1 Prevention

### Events & Real-Time Broadcasting (`app/Events/`)
- Use `ShouldBroadcastNow` for latency-sensitive UI updates (chat, notifications, presence) or `ShouldBroadcast` for queued fan-out.
- Define explicit `broadcastAs(): string` and minimal `broadcastWith(): array` payloads on `PrivateChannel('user.' . $recipientId)` authorized in `routes/channels.php`.
- Wrap non-critical broadcasts in `try { event(...); } catch (Throwable $e) { Log::warning(...); }` so socket outages never break HTTP writes.
- Keep `Model::saved` / `Model::created` hooks non-blocking: check `$model->wasRecentlyCreated || $model->wasChanged([...])` and dispatch queued jobs guarded by `Cache::add($lockKey, true, $ttl)`.

### Reusable Services & N+1 Prevention (`app/Services/`)
- Enforce `Model::preventLazyLoading(! app()->isProduction())` in `AppServiceProvider::boot()`.
- Eager-load relations with explicit columns (`->with(['owner:id,name'])`) and counts (`->withCount('games as live_games_count')`).
- Batch cache reads with `Cache::many($keys)` and bulk DB lookups with `whereIn(...)->get()->keyBy('id')`.
- Chunk bulk writes via `upsert()` or `array_chunk($rows, 100)`.

### Request-Scoped Caching & Persistent Snapshots
- Bind read-heavy config/rate services with `$this->app->scoped(MyService::class)`.
- Memoize config & snapshots in instance properties per request, and provide `flushMemoryCache(bool $syncContainer = true)` on writes to keep container instances in sync.
- Persist critical external API snapshots to **both** `Cache` and DB (`app_configs`) so live data survives `cache:clear`, with a cooldown-guarded lazy fetch on first miss outside unit tests.
- **Blueprint:** [ScopedSnapshotService.php](./examples/ScopedSnapshotService.php)

---

## 6. Auth Security, Middleware Stack & Encrypted Browser Responses

### Global Middleware Order (`bootstrap/app.php`)
Register middlewares in this exact order:
```php
->withMiddleware(function (Middleware $middleware): void {
    $middleware->trustProxies(at: '*');
    $middleware->append(SetAppLocale::class);
    $middleware->append(SecurityHeaders::class);
    $middleware->append(EncryptBrowserResponses::class);
})
```
- **`SetAppLocale`:** Resolve locale deterministically (`X-App-Locale` header → `?lang=` query → `Accept-Language` → `'en'`), strictly whitelisting supported locales before `app()->setLocale($locale)`.
- **`SecurityHeaders`:** Set `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and emit `Strict-Transport-Security: max-age=31536000; includeSubDomains` **ONLY when `$request->isSecure()`**.
- **`EncryptBrowserResponses` + `BrowserResponseCrypto` (AES-256-GCM):**
  - `issueBrowserBundle()` generates a 32-byte ephemeral AES key + TTL-bound `Crypt::encryptString` `X-Transport-Token`.
  - On opt-in requests (`X-Encrypted-Response: 1` + valid `X-Transport-Token`), encrypt JSON bodies with `aes-256-gcm` (`base64(12B IV || ciphertext || 16B tag)`), preserve headers/cookies, set `Content-Type: application/octet-stream`, `X-Response-Encrypted: 1`, `Cache-Control: no-store, no-cache, must-revalidate, private`, and `Vary: X-Encrypted-Response`.
  - Skip `admin*`, `livewire*`, Telescope path, `BinaryFileResponse`, `StreamedResponse`, `204`, empty, and non-JSON responses.
  - Application-layer payload encryption is defense-in-depth and **never replaces HTTPS/TLS, authentication, or authorization**.
- **Blueprint:** [MiddlewareSecurityLocaleCrypto.php](./examples/MiddlewareSecurityLocaleCrypto.php)

### Auth Security Hardening (`config/auth_security.php`, `AuthSecurityService`)
- Track login/OTP failures across **all** linked identifiers simultaneously (`user_id`, normalized `phone`, lowercased `email`).
- Escalate progressively: CAPTCHA challenge (`turnstile`/`hcaptcha`/`recaptcha`/`log`) → `429` lockout with `Retry-After`.
- Layer `RateLimiter` rules in `AppServiceProvider`: per-IP + per-normalized-phone limits (`10/min/IP` + `5/min` & `20/hr` per phone).
- Authenticated password changes (`PATCH /api/v1/auth/password`) verify `Hash::check($current, $user->password)` and throttle with `auth-login`.

---

## 7. Postman Collection (API Projects) & Local Composer Packages

### Postman Collection v2.1.0 (`postman/<project-slug>.postman_collection.json`)
Whenever a project exposes endpoints in `routes/api.php`:
- Create and maintain a valid Postman v2.1.0 collection grouped by domain/controller.
- Define collection variables: `base_url`, `api_prefix`, `token`, `locale` (`en`/`ar`).
- Set collection-level `bearer` auth (`{{token}}`), override with `noauth` on public routes, and include `Accept: application/json` + `X-App-Locale: {{locale}}`.
- Match request JSON bodies and query/path params to each `FormRequest`, attach a post-response `test` script on Login/Register to auto-save `pm.collectionVariables.set('token', ...)`, and update the collection whenever API routes or contracts change.
- **Blueprint:** [postman_collection.template.json](./examples/postman_collection.template.json)

### First-Party Local Composer Packages (`packages/<vendor>/<name>`)
- Extract owned or unmaintained dependencies into `packages/<vendor>/<name>/` with PSR-4 autoloading, `extra.laravel.providers`, and a root `composer.json` `path` repository (`"symlink": true`), removing all legacy vendor references.

---

## 8. Blueprints, Automated Audits & Mandatory Verification

### Copy-Paste Blueprints
- [StrategyAndDecoratorTemplate.php](./examples/StrategyAndDecoratorTemplate.php) — Value Object, Strategy + Resolver, Decorator & Container Tagging
- [RepositoryTemplate.php](./examples/RepositoryTemplate.php) — Contract, Repository, Binding & Thin Controller
- [ApiResponse.php](./examples/ApiResponse.php) — Centralized JSON Response Builder
- [ScopedSnapshotService.php](./examples/ScopedSnapshotService.php) — Scoped Memoized Service with Cache + DB Fallback
- [MiddlewareSecurityLocaleCrypto.php](./examples/MiddlewareSecurityLocaleCrypto.php) — `SetAppLocale`, `SecurityHeaders`, `BrowserResponseCrypto` & `EncryptBrowserResponses`
- [postman_collection.template.json](./examples/postman_collection.template.json) — Postman v2.1.0 Collection Blueprint

### Verification Checklist Before Finishing Any Task
1. Run all automated audits:
   ```bash
   node ./scripts/audit-controllers.cjs app/Http/Controllers
   node ./scripts/audit-responses.cjs .
   node ./scripts/audit-translations.cjs . en,ar
   ```
2. Lint modified PHP files (`php -l <file>`).
3. Run PHPUnit feature & unit suites (`php artisan test`), including `DB::enableQueryLog()` O(1) query assertions for N+1-sensitive endpoints.
4. If `routes/api.php` was created or modified, update `postman/<project-slug>.postman_collection.json` and validate JSON syntax.
