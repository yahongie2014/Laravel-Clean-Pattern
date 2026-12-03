---
name: laravel-centralized-api-response
description: >-
  Use this skill when building or refactoring Laravel API controllers and services
  to enforce a single centralized JSON response contract via App\Support\ApiResponse
  and base Controller helpers, eliminating raw response()->json() calls.
---

# Laravel Centralized API Response

Standardize every JSON endpoint behind one response builder so mobile, web, and third-party clients always receive predictable payloads and localized messages.

## Contract

All responses flow through `app/Support/ApiResponse.php` and protected helpers on `app/Http/Controllers/Controller.php`:

- `jsonSuccess(mixed $data = null, ?string $message = null, int $status = 200, array $extra = [], bool $includeData = true): JsonResponse`
- `jsonCreated(mixed $data = null, ?string $message = null, array $extra = []): JsonResponse`
- `jsonOk(array $payload = [], int $status = 200): JsonResponse`
- `jsonError(string $message, int $status = 422, mixed $data = null, array $extra = []): JsonResponse`
- `jsonUnauthorized(?string $message = null): JsonResponse` (401)
- `jsonForbidden(?string $message = null): JsonResponse` (403)
- `jsonNotFound(?string $message = null): JsonResponse` (404)

Standard envelope:
```json
{
  "success": true,
  "message": "Optional localized message",
  "data": {}
}
```

## Rules

1. **Zero Raw `response()->json()` Calls** in `app/Http/Controllers/**` and `app/Services/**`.
2. **Always Localize User-Facing Messages** via `__('messages.<key>')` with matching entries in both `lang/en/messages.php` and `lang/ar/messages.php`.
3. **Use API Resources** (`app/Http/Resources/*Resource.php`) to shape model payloads before passing them to `jsonSuccess` / `jsonCreated`.
4. **Services & Middleware** that build responses outside controllers call `ApiResponse::error(...)` / `ApiResponse::success(...)` directly.

## Reference & Automation

- **Blueprint Class:** [ApiResponse.php](./examples/ApiResponse.php)
- **Response Audit Script:** Run `node ./scripts/audit-responses.cjs .` ([audit-responses.cjs](./scripts/audit-responses.cjs)) to verify 0 raw `response()->json()` calls.

## Verification

1. Run the audit script:
   ```bash
   node ./scripts/audit-responses.cjs .
   ```
   Expected result: `OK: 0 raw response()->json() calls found.`
2. Run feature tests covering auth, CRUD, and error status codes (`401`, `403`, `404`, `422`, `429`).
