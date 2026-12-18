type MediaProbe = {
  kind: "microphone" | "camera" | "screen";
  stream: MediaStream;
};

let activeProbe: MediaProbe | null = null;

const statusElement = document.querySelector<HTMLOutputElement>("#media-status");
const devicesElement = document.querySelector<HTMLOutputElement>("#media-devices");
const videoElement = document.querySelector<HTMLVideoElement>("#media-preview");

function setStatus(message: string): void {
  if (statusElement) {
    statusElement.textContent = message;
  }
}

function stopActiveProbe(): void {
  activeProbe?.stream.getTracks().forEach((track) => track.stop());
  activeProbe = null;
  if (videoElement) {
    videoElement.srcObject = null;
  }
}

function describeTracks(stream: MediaStream): string {
  return stream
    .getTracks()
    .map((track) => {
      const settings = track.getSettings();
      return `${track.kind}: ${track.label || "unnamed"}, ready=${track.readyState}, muted=${track.muted}, device=${settings.deviceId || "unknown"}`;
    })
    .join("\n");
}

async function startProbe(
  kind: MediaProbe["kind"],
  requestStream: () => Promise<MediaStream>,
): Promise<void> {
  stopActiveProbe();
  setStatus(`Requesting ${kind}...`);

  try {
    const stream = await requestStream();
    activeProbe = { kind, stream };
    if (videoElement) {
      videoElement.srcObject = stream;
      await videoElement.play().catch(() => undefined);
    }
    setStatus(`${kind} active\n${describeTracks(stream)}`);
  } catch (error) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    setStatus(`${kind} failed\n${detail}`);
  }
}

async function enumerateDevices(): Promise<void> {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    if (devicesElement) {
      devicesElement.textContent = devices
        .map((device) => `${device.kind}: ${device.label || "permission required"} (${device.deviceId || "unknown"})`)
        .join("\n");
    }
  } catch (error) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    if (devicesElement) {
      devicesElement.textContent = detail;
    }
  }
}

document.querySelector("#probe-microphone")?.addEventListener("click", () => {
  void startProbe("microphone", () =>
    navigator.mediaDevices.getUserMedia({ audio: true, video: false }),
  );
});

document.querySelector("#probe-camera")?.addEventListener("click", () => {
  void startProbe("camera", () =>
    navigator.mediaDevices.getUserMedia({ audio: false, video: true }),
  );
});

document.querySelector("#probe-screen")?.addEventListener("click", () => {
  void startProbe("screen", () =>
    navigator.mediaDevices.getDisplayMedia({ audio: true, video: true }),
  );
});

document.querySelector("#stop-probe")?.addEventListener("click", () => {
  stopActiveProbe();
  setStatus("Stopped");
});

document.querySelector("#enumerate-devices")?.addEventListener("click", () => {
  void enumerateDevices();
});

window.addEventListener("beforeunload", stopActiveProbe);

setStatus("Media APIs available");
