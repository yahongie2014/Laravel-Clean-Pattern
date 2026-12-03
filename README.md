# 🚀 Clawhub Laravel Clean Pattern Master Skill

<p align="center">
  <b>The gold standard for production-grade Laravel APIs and Clean Architecture.</b><br />
  Built with Repository Pattern, Centralized API Responses, Scoped Caching, Zero N+1 Queries, and Hardened Auth.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.1.0-blue?style=for-the-badge" alt="Version" />
  <img src="https://img.shields.io/badge/Laravel-12.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel" />
  <img src="https://img.shields.io/badge/PHP-8.3+-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP" />
  <img src="https://img.shields.io/badge/Clean--Pattern-Repository%20%2B%20DI-green?style=for-the-badge" alt="Clean Pattern" />
  <img src="https://img.shields.io/badge/Skills-11%20Modules-7C3AED?style=for-the-badge" alt="Skills" />
</p>

<p align="center">
  <a href="https://clawhub.ai/yahongie2014/laravel-clean-pattern">
    <b>Visit Repository on Clawhub.ai</b>
  </a>
</p>

---

## 🌟 Overview

The **Laravel Clean Pattern Master Skill** is a native **Antigravity Plugin** and production architectural blueprint extracted from real-world Laravel + Expo systems. It enforces strict separation of concerns, eliminates fat controllers and N+1 queries, standardizes JSON responses and localization (EN/AR), and ships with executable audit scripts and copy-paste blueprints.

## 🏗️ Core Architecture (Clean Layered Pattern)

Every backend feature follows a strict, predictable **5-Layer Clean Pattern**:

1.  **`FormRequest` (Gatekeeper)**: Input normalization (`prepareForValidation`), `Rule::enum` validation, and authenticated user resolution.
2.  **`Controller` (Orchestrator)**: Thin HTTP layer — zero Eloquent queries, zero `DB::transaction`, zero raw `response()->json()`.
3.  **`RepositoryInterface` + `Repository` (Persistence)**: All Eloquent queries, `DB::transaction` + `lockForUpdate`, `with()` / `withCount()` eager loading, bound in `AppServiceProvider`.
4.  **`Service` (Reusable Domain Logic)**: Single-responsibility DI services (`scoped` for per-request memoization, Cache + DB fallback, cross-cutting notifications).
5.  **`ApiResource` + `ApiResponse` (Contract)**: Strict typed JSON shaping (`whenLoaded()`), masked private fields, and unified `{ success, message, data }` envelopes.

## 🚀 Key Features

-   **🧱 Strict Repository Pattern**: Interface + implementation split with automated controller auditing (`audit-controllers.cjs`).
-   **📦 Centralized API Responses**: Single `App\Support\ApiResponse` & base `Controller` helpers with zero raw `response()->json()` calls (`audit-responses.cjs`).
-   **⚡ Zero N+1 Queries**: `Model::preventLazyLoading`, `with()` / `withCount()`, batched `Cache::many()`, and request-scoped memoization (`$this->app->scoped`).
-   **🏷️ Typed Backed Enums**: PHP 8.1+ Enums with `label()`, `options()`, `fromCode()`, and live API rate delegation with static fallback.
-   **🛡️ Auth Security Hardening**: Cross-identifier lockouts (`user_id` + `phone` + `email`), CAPTCHA escalation, layered IP + phone rate limiting, and secure password updates.
-   **📡 Events & Real-Time Broadcasting**: `ShouldBroadcastNow`, `PrivateChannel` auth, minimal payloads, and non-blocking `Model::saved` queued jobs.
-   **📱 Companion Expo Clean Architecture**: 3-file component split (`index.tsx`, `styles.ts`, `types.ts`), Dark/Light/System themes, Safe Area color tokens, iOS-safe inline modals, and EN/AR i18n parity (`audit-mobile-i18n.cjs`).

## 🧠 Included Skills (11 Modules)

| Skill | Focus | Automation / Blueprint |
| :--- | :--- | :--- |
| **[`laravel-repository-pattern`](./skills/laravel-repository-pattern/SKILL.md)** | **Contracts, Repositories & Thin Controllers** | `RepositoryTemplate.php` · `audit-controllers.cjs` |
| **[`laravel-centralized-api-response`](./skills/laravel-centralized-api-response/SKILL.md)** | **Unified `ApiResponse` JSON Contract** | `ApiResponse.php` · `audit-responses.cjs` |
| **[`laravel-enums-and-value-objects`](./skills/laravel-enums-and-value-objects/SKILL.md)** | **Backed Enums, Metadata & Live Delegation** | `label()`, `options()`, `fromCode()`, `Rule::enum` |
| **[`laravel-form-requests-and-validation`](./skills/laravel-form-requests-and-validation/SKILL.md)** | **FormRequests & Input Normalization** | `prepareForValidation()`, localized errors |
| **[`laravel-api-resources`](./skills/laravel-api-resources/SKILL.md)** | **Typed `JsonResource` Contracts** | `whenLoaded()`, `whenCounted()`, viewer guards |
| **[`laravel-events-and-realtime-broadcasting`](./skills/laravel-events-and-realtime-broadcasting/SKILL.md)** | **Events, Reverb & Private Channels** | `ShouldBroadcastNow`, queued `Model::saved` hooks |
| **[`laravel-reusable-services-and-n-plus-one`](./skills/laravel-reusable-services-and-n-plus-one/SKILL.md)** | **Reusable DI Services & N+1 Prevention** | `preventLazyLoading`, `withCount`, `Cache::many()` |
| **[`laravel-scoped-service-caching`](./skills/laravel-scoped-service-caching/SKILL.md)** | **Scoped Memoization & DB Snapshots** | `ScopedSnapshotService.php` |
| **[`laravel-auth-security-hardening`](./skills/laravel-auth-security-hardening/SKILL.md)** | **Lockouts, CAPTCHA & Rate Limiting** | Cross-identifier lockout + IP/phone throttling |
| **[`laravel-local-composer-package`](./skills/laravel-local-composer-package/SKILL.md)** | **First-Party Local Composer Packages** | `packages/<vendor>/<name>` + Laravel auto-discovery |
| **[`expo-clean-component-architecture`](./skills/expo-clean-component-architecture/SKILL.md)** | **Expo Components, Themes & Safe Areas** | `audit-mobile-i18n.cjs` |

## 📁 Directory Structure

```text
Laravel-Clean-Pattern/
├── plugin.json                                     # Native Antigravity plugin manifest
├── README.md                                       # Documentation & quickstart
├── rules/
│   └── AGENTS.md                                   # Consolidated clean-architecture rules
└── skills/
    ├── laravel-repository-pattern/
    │   ├── SKILL.md
    │   ├── examples/RepositoryTemplate.php
    │   └── scripts/audit-controllers.cjs
    ├── laravel-centralized-api-response/
    │   ├── SKILL.md
    │   ├── examples/ApiResponse.php
    │   └── scripts/audit-responses.cjs
    ├── laravel-enums-and-value-objects/
    │   └── SKILL.md
    ├── laravel-form-requests-and-validation/
    │   └── SKILL.md
    ├── laravel-api-resources/
    │   └── SKILL.md
    ├── laravel-events-and-realtime-broadcasting/
    │   └── SKILL.md
    ├── laravel-reusable-services-and-n-plus-one/
    │   └── SKILL.md
    ├── laravel-scoped-service-caching/
    │   ├── SKILL.md
    │   └── examples/ScopedSnapshotService.php
    ├── laravel-auth-security-hardening/
    │   └── SKILL.md
    ├── laravel-local-composer-package/
    │   └── SKILL.md
    └── expo-clean-component-architecture/
        ├── SKILL.md
        └── scripts/audit-mobile-i18n.cjs
```

## ⚙️ Installation & Verification

### Install as a Native Antigravity Plugin (Recommended)

```bash
# Workspace-scoped (shared via Git)
cp -r Laravel-Clean-Pattern .agents/plugins/laravel-clean-pattern

# Global (macOS / Linux)
cp -r Laravel-Clean-Pattern ~/.gemini/config/plugins/laravel-clean-pattern
```

```powershell
# Global (Windows PowerShell)
Copy-Item -Recurse -Force Laravel-Clean-Pattern "$env:USERPROFILE\.gemini\config\plugins\laravel-clean-pattern"
```

### Run Automated Architecture Audits

```bash
# Verify 0 raw response()->json() calls in controllers & services
node Laravel-Clean-Pattern/skills/laravel-centralized-api-response/scripts/audit-responses.cjs .

# Verify thin controllers (0 direct DB/Eloquent queries)
node Laravel-Clean-Pattern/skills/laravel-repository-pattern/scripts/audit-controllers.cjs app/Http/Controllers

# Verify 100% EN/AR mobile translation parity
node Laravel-Clean-Pattern/skills/expo-clean-component-architecture/scripts/audit-mobile-i18n.cjs mobile
```

## 🔗 Documentation

- **Plugin Manifest**: [plugin.json](./plugin.json)
- **Consolidated Architecture Rules**: [rules/AGENTS.md](./rules/AGENTS.md)
- **Companion Mobile Skill**: [clawhub.ai/yahongie2014/react-native-clean-pattern](https://clawhub.ai/yahongie2014/react-native-clean-pattern)

---

## 👨‍💻 Author

**yahongie2014 (coder79)**
- **Clawhub**: [@yahongie2014](https://clawhub.ai/yahongie2014/laravel-clean-pattern)
- **GitHub**: [yahongie2014](https://github.com/yahongie2014)
- **Website**: [coder79.me](https://coder79.me)

---
*Generated by Antigravity · Laravel Clean Pattern Plugin v2.1.0*
