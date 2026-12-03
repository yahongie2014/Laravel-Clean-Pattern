---
name: laravel-auth-security-hardening
description: >-
  Use this skill when implementing or hardening Laravel authentication endpoints with
  cross-identifier lockouts, CAPTCHA escalation, layered IP + phone rate limiting,
  and secure password/token flows.
---

# Laravel Auth Security Hardening

Protect login, OTP, and password endpoints against brute-force, credential stuffing, and distributed identifier attacks.

## Layers to Implement

1. **Centralized Config (`config/auth_security.php`)**
   - Define thresholds for progressive lockout (`max_attempts`, `lockout_minutes`, `captcha_after_attempts`), CAPTCHA driver (`turnstile`, `hcaptcha`, `recaptcha`, `log`), and site/secret keys via `.env`.

2. **Cross-Identifier Lockout Service (`app/Services/AuthSecurityService.php`)**
   - Track failures across **all** related identifiers simultaneously (`user_id`, normalized `phone`, lowercased `email`) so rotating between phone and email on the same account cannot bypass lockouts.
   - Expose:
     - `check(Request $request, ?int $userId, ?string $phone, ?string $email): ?JsonResponse`
     - `recordFailure(?int $userId, ?string $phone, ?string $email): array`
     - `clearFailures(?int $userId, ?string $phone, ?string $email): void`
     - `buildFailureResponse(string $message, array $state): JsonResponse` (returns `429` with `Retry-After`, `locked`, `captcha_required`, `captcha_driver`, `captcha_site_key`).

3. **Layered Rate Limiting (`AppServiceProvider::configureRateLimiting()`)**
   - Combine per-IP and per-normalized-phone limits (e.g., `10/min` per IP + `5/min` and `20/hr` per phone on `auth-login`) so distributed IPs targeting one phone are throttled.

4. **Authenticated Password Change (`PATCH /api/v1/auth/password`)**
   - Validate via dedicated `ChangePasswordRequest` (`current_password`, `password: min:8, confirmed, different:current_password`).
   - Verify `Hash::check($current, $user->password)` before updating; throttle with `throttle:auth-login`.

## Verification

1. Test guest rejection (`401`), wrong password failure tracking, CAPTCHA escalation threshold, cross-identifier lockout (`429`), and failure reset on valid login.
2. Run `php artisan test tests/Feature/AuthSecurityLockoutTest.php tests/Feature/ChangePasswordApiTest.php`.
