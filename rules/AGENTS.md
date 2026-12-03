# Laravel + Expo Clean Architecture Rules

Follow these architectural standards across all Laravel backend and Expo mobile work:

## Laravel Backend
- **Repository Pattern:** Controllers must remain thin HTTP orchestrators. Never place direct Eloquent queries, `DB::transaction`, or `Schema::hasTable` calls inside controllers; delegate to `app/Repositories/Contracts/*RepositoryInterface.php` implementations bound in `AppServiceProvider`.
- **Centralized JSON Responses:** Never call `response()->json(...)` directly in controllers or services. Always use `App\Support\ApiResponse` or base `Controller` helpers (`jsonSuccess`, `jsonCreated`, `jsonError`, `jsonUnauthorized`, `jsonForbidden`, `jsonNotFound`).
- **Backed Enums:** Use PHP 8.1+ Backed Enums in `app/Enums/` with `label()`, `options()`, `fromCode()`, and `Rule::enum(...)` instead of raw status/currency strings.
- **FormRequests & Validation:** Never call `$request->validate(...)` inline in controllers; use dedicated `app/Http/Requests/**` classes with `prepareForValidation()` normalization and localized `__('messages.*')` errors.
- **API Resources:** Transform models through `app/Http/Resources/*Resource.php` using `whenLoaded()` / `whenCounted()` and viewer-aware conditional fields—never return raw Eloquent models.
- **Events & Broadcasting:** Emit minimal payloads on `PrivateChannel` (`routes/channels.php`), keep model `saved` hooks non-blocking via queued jobs + `Cache::add` locks, and guard non-critical broadcasts against outages.
- **Reusable Services & N+1 Prevention:** Build single-responsibility Services with constructor DI (`scoped` for per-request memoization), enforce `Model::preventLazyLoading(! app()->isProduction())`, eager-load with `with()`/`withCount()`, and batch cache reads with `Cache::many()`.

## Expo / React Native Mobile
- **3-File Component Split:** Split reusable components into `index.tsx`, `styles.ts` (`createStyles`), and `types.ts` (plus `controller.ts` for screens).
- **Theme-Reactive Styling:** Never use static module-level `StyleSheet.create(...)` with theme colors. Memoize `createStyles(isRtl)` with `[isRtl, resolvedTheme]` and use semantic color tokens (`safeAreaTop`, `safeAreaBottom`, `bg`, `surface`, `card`, `text`, `textDark`).
- **Safe Area & Modals:** Prefer synchronous `useSafeAreaInsets()` on `<View>` over `<SafeAreaView>` in headers, modals, and screens. Never stack two native `<Modal>` components on iOS; use `inline` absolute-fill overlays inside parent modals.
- **i18n Parity:** Keep `en` and `ar` translation keys 100% in sync with zero hardcoded English UI strings.
