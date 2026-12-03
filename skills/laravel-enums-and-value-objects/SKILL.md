---
name: laravel-enums-and-value-objects
description: >-
  Use this skill when creating or refactoring PHP 8.1+ Backed Enums in Laravel
  (app/Enums/*) for statuses, currencies, roles, regions, or pricing tiers, including
  API/Filament options(), safe parsing, and live service delegation with static fallback.
---

# Laravel Backed Enums & Value Objects

Replace magic strings and scattered switch statements with strongly typed PHP Backed Enums in `app/Enums/`.

## Standards

1. **Backed Enums Only**
   - Use `enum OrderStatus: string` or `enum WeeklyPriceTier: int`.
   - Never hardcode raw status strings in controllers, repositories, or migrations when an Enum exists.

2. **Self-Contained Metadata & UI Options**
   - Expose helper methods directly on the enum:
     - `label(): string` (localized via `__('messages.*')` when user-facing)
     - `color(): string` / `icon(): string` (for Filament badges & tables)
     - `public static function options(): array` returning `[['value' => ..., 'label' => ...]]` for API dropdowns or `[value => label]` for Filament `Select`.
     - `public static function fromCode(?string $code): ?self` normalizing `strtoupper(trim(...))` before `self::tryFrom(...)`.

3. **Live Rate / Dynamic Value Delegation (Zero Circular Recursion)**
   - When an enum provides a value that can be updated from an external API (e.g., `Currency::egpRate()`), delegate to a request-scoped service (`app(ExchangeRateService::class)->egpPerUnit($this->value)`).
   - Keep a separate `defaultEgpRate(): float` static fallback method that the service calls when no live snapshot exists, preventing infinite recursion and working safely outside a booted container.

4. **Model Casting & Validation**
   - Cast enum columns in Eloquent models via `protected function casts(): array { return ['status' => OrderStatus::class]; }`.
   - Validate request inputs with `Rule::enum(OrderStatus::class)`.

## Verification

1. Add a unit test (`tests/Unit/*EnumsTest.php`) iterating `MyEnum::cases()` to assert every case has a non-empty `label()`, valid metadata, and `options()` returns all cases.
2. Run `php artisan test tests/Unit/`.
