# 🚀 Clawhub Laravel Clean Pattern Master Skill

<p align="center">
  <b>The gold standard for production-grade Laravel APIs and Clean Architecture.</b><br />
  Built with Repository Pattern, Centralized API Responses, Scoped Caching, Zero N+1 Queries, and Hardened Auth.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.2.0-blue?style=for-the-badge" alt="Version" />
  <img src="https://img.shields.io/badge/Laravel-12.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white" alt="Laravel" />
  <img src="https://img.shields.io/badge/PHP-8.3+-777BB4?style=for-the-badge&logo=php&logoColor=white" alt="PHP" />
  <img src="https://img.shields.io/badge/Clean--Pattern-Repository%20%2B%20DI-green?style=for-the-badge" alt="Clean Pattern" />
</p>

<p align="center">
  <a href="https://clawhub.ai/yahongie2014/laravel-clean-pattern">
    <b>Visit Repository on Clawhub.ai</b>
  </a>
</p>

---

## 🌟 Overview

The **Laravel Clean Pattern Master Skill** is a unified **Antigravity Plugin & Master Skill** extracted from production Laravel systems. It enforces strict separation of concerns, eliminates fat controllers and N+1 queries, standardizes JSON responses and localization (EN/AR), and ships with progressive reference guides, copy-paste blueprints, and executable audit scripts.

## 🏗️ Core Architecture (5-Layer Clean Pattern)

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
-   **📦 First-Party Local Composer Packages**: Migrating dependencies into `packages/<vendor>/<name>` with PSR-4 autoloading and Laravel auto-discovery.

## 📁 Directory Structure

```text
Laravel-Clean-Pattern/
├── plugin.json                                     # Native Antigravity plugin manifest
├── README.md                                       # Documentation & quickstart
├── rules/
│   └── AGENTS.md                                   # Consolidated clean-architecture rules
└── skills/
    └── laravel-clean-pattern/                      # Unified Master Skill
        ├── SKILL.md                                # Main skill instructions & workflow
        ├── references/
        │   ├── repository-and-responses.md
        │   ├── enums-requests-resources.md
        │   └── events-services-caching-security.md
        ├── examples/
        │   ├── RepositoryTemplate.php
        │   ├── ApiResponse.php
        │   └── ScopedSnapshotService.php
        └── scripts/
            ├── audit-controllers.cjs
            └── audit-responses.cjs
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
node Laravel-Clean-Pattern/skills/laravel-clean-pattern/scripts/audit-responses.cjs .

# Verify thin controllers (0 direct DB/Eloquent queries)
node Laravel-Clean-Pattern/skills/laravel-clean-pattern/scripts/audit-controllers.cjs app/Http/Controllers
```

## 🔗 Documentation

- **Master Skill Guide**: [skills/laravel-clean-pattern/SKILL.md](./skills/laravel-clean-pattern/SKILL.md)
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
*Generated by Antigravity · Laravel Clean Pattern Plugin v2.2.0*
