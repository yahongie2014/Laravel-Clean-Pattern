---
name: laravel-local-composer-package
description: >-
  Use this skill when extracting or migrating an unmaintained third-party library into a
  first-party local Composer path package inside packages/<vendor>/<name> with PSR-4
  autoloading and Laravel auto-discovery.
---

# First-Party Local Composer Package

Migrate external dependencies into an owned, versioned local Composer package under `packages/<vendor>/<package>/`.

## Directory Layout

```text
packages/<vendor>/<package>/
├── composer.json       # PSR-4 autoload, MIT license, extra.laravel.providers
├── LICENSE
├── README.md
└── src/
    ├── Client.php
    └── Laravel/
        └── <Package>ServiceProvider.php
```

## Step-by-Step Procedure

1. Create `packages/<vendor>/<package>/composer.json` with:
   - `"name": "<vendor>/<package>"`, `"type": "library"`, `"license": "MIT"`, `"version": "1.0.0"`
   - `"autoload": { "psr-4": { "<Namespace>\\": "src/" } }`
   - `"extra": { "laravel": { "providers": ["<Namespace>\\Laravel\\<Package>ServiceProvider"] } }`
2. Register the local path repository in root `composer.json`:
   ```json
   "repositories": [
     {
       "type": "path",
       "url": "packages/<vendor>/<package>",
       "options": { "symlink": true }
     }
   ]
   ```
3. Replace the old package in root `composer.json` `require` with `"<vendor>/<package>": "*"` (or `"^1.0"`).
4. Update all `use OldVendor\\...` imports across `app/`, `config/`, and `tests/` to the new `<Namespace>\\...`.
5. Run `composer update <vendor>/<package>` (or `composer install --no-scripts` if lock refresh is needed) and confirm the old vendor directory is completely removed from `vendor/`.

## Verification

1. Confirm zero references to the old namespace remain (`grep -rn "OldVendor\\\\" app config tests composer.json`).
2. Confirm `vendor/<old-vendor>` does not exist and `vendor/<vendor>/<package>` is linked.
3. Add a unit test verifying package classes, service provider registration, and key DTOs/methods, then run `php artisan test`.
