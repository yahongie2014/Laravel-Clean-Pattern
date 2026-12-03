# Repository Pattern & Centralized API Responses

## 1. Repository Pattern

- **Contract:** `app/Repositories/Contracts/<Domain>RepositoryInterface.php`
- **Implementation:** `app/Repositories/<Domain>Repository.php`
- **Binding:** `$this->app->bind(<Domain>RepositoryInterface::class, <Domain>Repository::class);` in `AppServiceProvider::register()`.
- **Thin Controllers:** Never import Eloquent models for querying or call `DB::transaction`, `Model::query()`, `Model::where()`, `Model::find()`, `Model::create()`, or `Schema::hasTable()` inside controllers.
- **Transactions & Locking:** Wrap multi-step state transitions in `DB::transaction(...)` with `->lockForUpdate()` inside the repository and return structured result arrays (`['code' => 200, 'model' => $m]` or `['code' => 422, 'message' => __('messages.*')]`).
- **Blueprint:** See [../examples/RepositoryTemplate.php](../examples/RepositoryTemplate.php).

## 2. Centralized API Responses

All endpoints flow through `App\Support\ApiResponse` ([../examples/ApiResponse.php](../examples/ApiResponse.php)) and base `Controller` helpers:

- `jsonSuccess(mixed $data = null, ?string $message = null, int $status = 200, array $extra = [], bool $includeData = true)`
- `jsonCreated(mixed $data = null, ?string $message = null, array $extra = [])`
- `jsonOk(array $payload = [], int $status = 200)`
- `jsonError(string $message, int $status = 422, mixed $data = null, array $extra = [])`
- `jsonUnauthorized(?string $message = null)` / `jsonForbidden(...)` / `jsonNotFound(...)`

Rules:
- **0 raw `response()->json()` calls** in `app/Http/Controllers/**` and `app/Services/**`.
- **All user-facing messages localized** via `__('messages.*')` in both `lang/en/messages.php` and `lang/ar/messages.php`.
