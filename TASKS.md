# Текущие задачи

## Активная задача

### WebRTC loopback для Tauri 2

Цель: проверить передачу media stream через два локальных RTCPeerConnection.

Файлы:

- `apps/desktop/`
- `Cargo.toml`
- `.github/workflows/ci.yml`

Критерий готовности:

- [x] Media probe UI создан.
- [x] Frontend build завершён успешно.
- [x] Tauri build завершён успешно.
- [x] WebRTC loopback UI создан.
- [x] Frontend build завершён успешно.
- [x] Tauri build завершён успешно.
- [x] Ручной microphone loopback-тест выполнен.
- [x] Ручной screen/system-audio loopback-тест выполнен.
- [ ] Результаты Linux WebRTC probe зафиксированы.

## Следующая задача

Перейти к двухкомпьютерному WebRTC-эксперименту и планировать шумоподавление.

