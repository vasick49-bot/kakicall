# Известные проблемы

## Текущие ограничения

- Реальный Linux-run выполнен через GitHub Actions.
- GitHub Actions показывает предупреждение о Node.js 20 в `actions/checkout@v4`;
  проверка завершается успешно.
- Tauri 2 media probe на Windows: микрофон и screen/system-audio capture работают.
- Камера недоступна: физической камеры нет, OBS Virtual Camera возвращает
  `NotReadableError: Could not start video source`.
- Probe не воспроизводит captured microphone/system audio, поэтому слуховая
  проверка эха и системного звука ещё не выполнена.
- WebRTC loopback не проверен вручную и не тестирует connectivity между
  двумя компьютерами или двумя Tauri process.
- Ручная media-проверка на Linux ещё не выполнена.

