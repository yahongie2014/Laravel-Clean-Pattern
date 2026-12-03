---
name: laravel-clean-pattern
description: >-
  Master Laravel Clean Architecture skill. Use when creating, refactoring, or auditing
  Laravel APIs and backend features using the Repository Pattern, Centralized API Responses,
  Backed Enums, FormRequests, API Resources, Events & Real-Time Broadcasting, Reusable
  Services, Scoped Caching & N+1 Prevention, Auth Security Hardening, and Local Composer Packages.
---

# Laravel Clean Pattern — Master Skill

A unified production architecture playbook for Laravel 12+ / PHP 8.3+ APIs. Enforces thin controllers, typed contracts, zero N+1 queries, hardened auth, and consistent localized JSON responses.

## 5-Layer Clean Architecture

Every backend feature must follow these 5 layers in order:

1. **FormRequest (`app/Http/Requests/**`)** — Input normalization (`prepareForValidation()`), `Rule::enum(...)` validation, and `authenticatedUser()`. Zero inline `$request->validate(...)` in controllers.
2. **Thin Controller (`app/Http/Controllers/**`)** — HTTP orchestration only. Zero direct Eloquent queries, `DB::transaction`, `Schema::hasTable`, or raw `response()->json()`.
3. **Repository (`app/Repositories/Contracts/*Interface.php` + `app/Repositories/*Repository.php`)** — All Eloquent queries, `DB::transaction` + `lockForUpdate()`, `with()` / `withCount()` eager loading, bound in `AppServiceProvider::register()`.
4. **Reusable Services (`app/Services/*Service.php`)** — Single-responsibility DI services (`scoped` for per-request memoization, Cache + DB persistent snapshots, cross-cutting notifications, auth security).
5. **API Resource & Response (`app/Http/Resources/*Resource.php` + `App\Support\ApiResponse`)** — Explicit typed scalar casting, `whenLoaded()` / `whenCounted()`, viewer-aware private fields, and unified `{ success, message, data }` envelopes.

## Core Modules (Progressive References)

Load the relevant reference when implementing or auditing a specific layer:

1. **[Repository Pattern & Centralized API Responses](./references/repository-and-responses.md)**
   - Contract/Repository split, `AppServiceProvider` bindings, transactions & locking, `ApiResponse` & base `Controller` helpers, localized `__('messages.*')`.
2. **[Enums, FormRequests & API Resources](./references/enums-requests-resources.md)**
   - PHP 8.1+ Backed Enums (`label()`, `options()`, `fromCode()`, live service delegation + static fallback), `FormRequest` normalization & rules, `JsonResource` N+1-safe serialization.
3. **[Events, Reusable Services, Scoped Caching, N+1 & Auth Hardening](./references/events-services-caching-security.md)**
   - `ShouldBroadcastNow` & `PrivateChannel`, non-blocking `Model::saved` queued hooks, `scoped` memoization + `flushMemoryCache()`, Cache + DB persistent snapshots, `Model::preventLazyLoading()`, `Cache::many()`, cross-identifier lockouts, CAPTCHA escalation, layered IP + phone throttling, and first-party local Composer path packages.

## Blueprints & Executable Audit Scripts

- **Blueprints:**
  - [RepositoryTemplate.php](./examples/RepositoryTemplate.php) — Contract, Repository, Binding & Thin Controller
  - [ApiResponse.php](./examples/ApiResponse.php) — Centralized JSON Response Builder
  - [ScopedSnapshotService.php](./examples/ScopedSnapshotService.php) — Scoped Memoized Service with Cache + DB Fallback
- **Automated Audits:**
  - `node ./scripts/audit-controllers.cjs app/Http/Controllers` — Detect direct Eloquent/DB/Schema calls in controllers
  - `node ./scripts/audit-responses.cjs .` — Verify 0 raw `response()->json()` calls in controllers & services

## Verification Checklist

1. Run both automated audits:
   ```bash
   node ./scripts/audit-controllers.cjs app/Http/Controllers
   node ./scripts/audit-responses.cjs .
   ```
2. Lint modified PHP files (`php -l <file>`).
3. Run PHPUnit feature & unit suites (`php artisan test`), including `DB::enableQueryLog()` O(1) query assertions for N+1-sensitive endpoints.
