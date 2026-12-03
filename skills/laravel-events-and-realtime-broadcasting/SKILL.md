---
name: laravel-events-and-realtime-broadcasting
description: >-
  Use this skill when designing Laravel domain events, real-time Reverb/Echo
  broadcasting (ShouldBroadcastNow, PrivateChannel, routes/channels.php), queued
  listeners, and non-blocking model lifecycle hooks (saved/created).
---

# Laravel Events & Real-Time Broadcasting

Decouple side effects (real-time UI updates, notifications, cache refreshes) from request handlers using typed Events, Private Channels, and queued jobs.

## Patterns

1. **Real-Time Events (`app/Events/*`)**
   - Implement `ShouldBroadcastNow` for latency-sensitive UI updates (chat messages, notifications, typing/presence) or `ShouldBroadcast` for queued fan-out.
   - Always define explicit `broadcastAs(): string` (e.g., `'message.sent'`, `'notification.created'`) and minimal `broadcastWith(): array` payloads (never serialize full Eloquent models with sensitive columns).
   - Target per-user private channels: `new PrivateChannel('user.' . $this->recipientId)`.

2. **Channel Authorization (`routes/channels.php`)**
   - Authorize every private channel strictly:
     ```php
     Broadcast::channel('user.{id}', fn (User $user, int $id): bool => (int) $user->id === $id);
     ```
   - Never expose private messages or notifications on public `Channel`.

3. **Non-Blocking Model Lifecycle Hooks (`AppServiceProvider::boot()`)**
   - Keep `Model::saved` / `Model::created` hooks lightweight and defensive:
     - Check `$model->wasRecentlyCreated || $model->wasChanged(['key_column'])` before acting.
     - Guard background dispatches with `Cache::add($lockKey, true, $ttl)` to coalesce rapid bursts.
     - Never perform synchronous external HTTP calls inside a model observer; dispatch a queued `Job` instead.

4. **Graceful Broadcast Failures**
   - Wrap `event(new ...)` calls in repositories/services inside `try { ... } catch (Throwable $e) { Log::warning(...); }` when broadcasting is non-critical so a Reverb/socket outage never breaks core HTTP writes.

## Verification

1. Use `Event::fake([MyBroadcastEvent::class])` in PHPUnit feature tests and assert `Event::assertDispatched(...)` with exact channel and payload checks.
2. For model lifecycle hooks, use `Queue::fake()` and assert the job is dispatched once on relevant changes and skipped on unrelated updates (remember to call `$model = $model->fresh()` so `wasRecentlyCreated` is reset).
