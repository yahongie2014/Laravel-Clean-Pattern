---
name: laravel-form-requests-and-validation
description: >-
  Use this skill when creating Laravel FormRequest classes (app/Http/Requests/**)
  to move validation and input normalization out of controllers, enforce Rule::enum,
  localize validation errors, and resolve authenticated API users cleanly.
---

# Laravel Form Requests & Validation

Keep controllers 100% free of inline `$request->validate(...)` calls by encapsulating authorization, normalization, and validation in dedicated `FormRequest` classes.

## Directory Layout

```text
app/Http/Requests/
├── Auth/
│   ├── LoginRequest.php
│   ├── RegisterRequest.php
│   └── ChangePasswordRequest.php
└── Api/
    ├── StoreRentalRequest.php
    └── UpdateRentalRequest.php
```

## Standards

1. **Normalize Inputs in `prepareForValidation()`**
   - Trim whitespace, lowercase emails (`strtolower(trim(...))`), uppercase region/currency codes (`strtoupper(trim(...))`), and strip non-digits from OTP codes before rules run.
2. **Strict Typed Rules**
   - Use array syntax for rules (`['required', 'string', 'min:8', 'confirmed']`) instead of pipe strings so custom `Rule::enum(...)`, `Rule::in(...)`, and `Rule::unique(...)->ignore(...)` compose cleanly.
   - Always validate `different:current_password` on password-change endpoints and `exists` / `in` for foreign identifiers.
3. **Authenticated User Helper on API FormRequests**
   - For bearer-token endpoints, resolve the user in `authorize()` (returning `false` / `401` if unauthenticated) and expose `authenticatedUser(): User` so the controller never duplicates token lookup logic.
4. **Localized Validation Messages**
   - Override `messages(): array` only when custom domain wording is needed, always backed by `__('messages.*')` in both `lang/en/messages.php` and `lang/ar/messages.php`.

## Verification

1. Search controllers for inline validation:
   ```bash
   grep -rn "\->validate(" app/Http/Controllers
   ```
   Expected result: **0 matches**.
2. Add feature tests asserting `422` responses for invalid/missing fields and `200`/`201` for normalized valid payloads.
