# Архитектура kakicall

## Текущее состояние

В репозитории создан минимальный Rust workspace и Tauri 2 desktop shell.
Полноценные компоненты Desktop Client, Node Engine и Rendezvous Server ещё не реализованы.

## Целевая структура

- `apps/desktop` — Tauri desktop client.
- `apps/rendezvous` — отдельный rendezvous server.
- `crates/*` — независимые Rust-модули identity, database, protocol, network-core,
  discovery, transport, signaling, sync-engine, security, room-manager, media-engine,
  file-transfer и background-service.
- `proto/` — схемы Protocol Buffers.
- `docs/` — архитектурные инструкции и решения.

## Принятые границы

- Node Engine является сетевым узлом каждого desktop client.
- Rendezvous Server не хранит содержимое переписок, ключи или медиапотоки.
- Local-first: сообщение сначала сохраняется локально и затем помещается в очередь.
- Desktop UI не должен содержать критическую бизнес-логику.

## Текущий технический эксперимент

Минимальный crate `crates/smoke` проверяет:

- корректность Rust workspace;
- сборку и запуск executable;
- выполнение unit-теста;
- наличие общего рабочего процесса для Windows и Linux.

Минимальный Tauri shell в `apps/desktop` проверяет:

- сборку frontend TypeScript/Vite;
- вызов Rust-кода из frontend;
- создание desktop executable;
- запуск desktop process;
- сборку на Windows и Linux через GitHub Actions.

Локальный WebRTC loopback в `apps/desktop` проверяет:

- создание двух RTCPeerConnection;
- exchange offer/answer без signaling server;
- передачу audio/video tracks через ICE;
- remote audio/video playback;
- прекращение stream и peer connections.

Manual two-computer signaling в `apps/desktop` проверяет:

- создание offer на компьютере A;
- передачу offer/answer через copy/paste;
- gathering ICE-кандидатов в SDP;
- применение answer на компьютере A;
- передачу media stream между двумя desktop process.

