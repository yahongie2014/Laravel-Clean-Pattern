# Backed Enums, FormRequests & API Resources

## 1. Backed Enums (`app/Enums/`)

- Use PHP 8.1+ Backed Enums (`enum Status: string`, `enum PriceTier: int`) instead of magic strings.
- Provide `label(): string`, `color(): string`, `icon(): string`, `options(): array` (for API & Filament selects), and `fromCode(?string $code): ?self` (`strtoupper(trim(...))` + `self::tryFrom(...)`).
- For live API-updated values (e.g., `Currency::egpRate()`), delegate to a request-scoped service (`app(ExchangeRateService::class)->egpPerUnit($this->value)`) and keep a separate `defaultEgpRate(): float` static fallback to prevent circular recursion.
- Cast enum columns in models (`protected function casts(): array`) and validate inputs via `Rule::enum(MyEnum::class)`.

## 2. FormRequests & Validation (`app/Http/Requests/**`)

- Never call `$request->validate(...)` inline in controllers.
- Normalize inputs in `prepareForValidation()` (trim strings, lowercase emails, uppercase currency/region codes, strip non-digits from OTPs).
- Use array syntax for rules (`['required', 'string', 'min:8', 'confirmed', 'different:current_password']`).
- For bearer-token APIs, resolve the user in `authorize()` and expose `authenticatedUser(): User`.
- Back custom `messages()` with `__('messages.*')`.

## 3. API Resources (`app/Http/Resources/*Resource.php`)

- Never return raw Eloquent models directly.
- Cast scalars explicitly (`(int)`, `(float)`, `(bool)`, `?string`) and format dates with `->toIso8601String()`.
- Always use `$this->whenLoaded('relation', ...)` and `$this->whenCounted('games')` so resources never trigger lazy-loading N+1 queries.
- Guard private fields (payment handles, tokens, credentials) with `$this->when($isOwner, ...)` or `$this->mergeWhen(...)`.
- Resolve cleanly via `(new ItemResource($item))->resolve($request)` and `ItemResource::collection($items)->resolve($request)`.
