---
name: laravel-api-resources
description: >-
  Use this skill when creating or refactoring Laravel API Resources
  (app/Http/Resources/*Resource.php) to decouple database columns from JSON contracts,
  prevent N+1 lazy loading with whenLoaded(), and guard private fields by viewer role.
---

# Laravel API Resources

Never return raw Eloquent models directly from API endpoints. Always transform models and arrays through dedicated `JsonResource` classes in `app/Http/Resources/`.

## Standards

1. **Explicit Output Contract & Strict Casting**
   - Explicitly cast every scalar field (`(int)`, `(float)`, `(bool)`, `?string`) and format timestamps with `->toIso8601String()`.
   - Never expose sensitive attributes (`password`, `npsso`, `refresh_token`, raw payment details) unless explicitly authorized.

2. **Prevent N+1 with `whenLoaded()` and `whenCounted()`**
   - Always wrap nested relations in `$this->whenLoaded('relation', fn () => ...)` and aggregate counts in `$this->whenCounted('games')`.
   - Never call `$this->relation->count()` or access un-eager-loaded relationships inside `toArray()`.

3. **Viewer-Aware Conditional Fields**
   - Use `$this->when($isOwner, ...)` or `$this->mergeWhen($canSeePrivate, [...])` to conditionally reveal private fields (e.g., unmasked payment handles, session tokens) only to authorized viewers.

4. **Consistent Resolution with `ApiResponse`**
   - Single item: `$this->jsonSuccess((new GameResource($game))->resolve($request))`
   - Collection: `$this->jsonSuccess(GameResource::collection($games)->resolve($request))`

## Verification

1. Ensure `Model::preventLazyLoading(! app()->isProduction())` is active during tests so any missing `with()` / `whenLoaded()` immediately throws a `LazyLoadingViolationException`.
2. Run feature tests asserting exact JSON keys (`assertJsonStructure`, `assertJsonMissingPath`) for both guest and owner viewers.
