---
name: laravel-repository-pattern
description: >-
  Use this skill when creating or refactoring Laravel controllers and data access layers
  into the Repository Pattern (Contracts interface, Repository implementation, AppServiceProvider
  binding, FormRequest validation, thin controllers, and N+1-free queries).
---

# Laravel Repository Pattern

Refactor fat controllers into thin HTTP orchestrators backed by typed repository interfaces and implementations.

## Architecture Rules

1. **Contract + Implementation Split**
   - Interface: `app/Repositories/Contracts/<Domain>RepositoryInterface.php`
   - Implementation: `app/Repositories/<Domain>Repository.php`
   - Binding: `$this->app->bind(<Domain>RepositoryInterface::class, <Domain>Repository::class);` in `app/Providers/AppServiceProvider::register()`.
2. **Thin Controllers Only**
   - Controllers must NEVER import Eloquent models for querying or call `DB::transaction`, `Model::where(...)`, `Model::create(...)`, or `Schema::hasTable(...)`.
   - Controllers only: resolve authenticated user, accept a validated `FormRequest`, call the repository, and return a standardized JSON response.
3. **Validation in FormRequests**
   - Keep all input normalization (`prepareForValidation()`) and validation rules in `app/Http/Requests/**`.
4. **Transactions, Locking & N+1 Prevention Inside Repositories**
   - Wrap multi-step state mutations in `DB::transaction(...)` with `->lockForUpdate()` when preventing race conditions.
   - Always eager-load relationships (`->with([...])`) and aggregate counts (`->withCount('relation as live_count')`) instead of querying inside loops or model serializers.
   - Return structured result arrays (`['code' => 200, 'model' => $m]` or `['code' => 422, 'message' => __('messages.*')]`) so controllers map cleanly to HTTP status codes.

## Step-by-Step Procedure

1. Audit the target controller for direct model queries, `DB::transaction`, `Cache`, and `Schema` calls.
2. Define `<Domain>RepositoryInterface` with explicit PHPDoc array shapes and return types.
3. Implement `<Domain>Repository` with constructor-injected services/dependencies.
4. Register the binding in `app/Providers/AppServiceProvider::register()`.
5. Inject `<Domain>RepositoryInterface` into the controller constructor and replace all inline persistence logic with repository method calls.
6. Remove unused model, `DB`, `Cache`, and `Schema` imports from the controller.

## Reference & Automation

- **Blueprint Template:** [RepositoryTemplate.php](./examples/RepositoryTemplate.php)
- **Controller Audit Script:** Run `node ./scripts/audit-controllers.cjs app/Http/Controllers` ([audit-controllers.cjs](./scripts/audit-controllers.cjs)) to detect direct persistence calls in controllers.

## Verification

1. Run the controller audit script and confirm 0 findings:
   ```bash
   node ./scripts/audit-controllers.cjs app/Http/Controllers
   ```
2. Run PHP syntax checks on all touched files:
   ```bash
   php -l app/Repositories/Contracts/<Domain>RepositoryInterface.php
   php -l app/Repositories/<Domain>Repository.php
   php -l app/Http/Controllers/<Path>/<Controller>.php
   php -l app/Providers/AppServiceProvider.php
   ```
2. Run the domain's PHPUnit feature test suite (`php artisan test tests/Feature/<Domain>Test.php`).
3. Confirm zero direct `::query()`, `::where(`, `::find(`, or `DB::transaction` calls remain in the controller.
