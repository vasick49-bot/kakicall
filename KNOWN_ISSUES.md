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
- WebRTC loopback на Windows работает, но не тестирует connectivity между
  двумя компьютерами или двумя Tauri process.
- Manual SDP signaling реализован, но двухкомпьютерный тест ещё не выполнен.
- WebView может выдавать ICE-кандидаты, но не переводить
  `iceGatheringState` в `complete`; manual signaling использует 2-second
  grace-period после последнего кандидата.
- Visible diagnostic log добавлен, но ручная проверка ещё не выполнена.
- Для скачивания private release другу нужен доступ к GitHub repository.
- Manual SDP может быть flattened при копировании через messenger; frontend
  нормализует SDP без переносов строк перед `setRemoteDescription`.
- Микрофон: в начале WebRTC playback появляются отрывки; после нескольких
  секунд звук стабилизируется, но качество остаётся низким.
- Системный звук: WebRTC playback содержит сильные артефакты, отрывки и
  стуки; требуется отдельное исследование capture/playback pipeline.
- Для будущего audio quality нужны шумоподавление и настройки микрофона.
- Ручная media-проверка на Linux ещё не выполнена.

