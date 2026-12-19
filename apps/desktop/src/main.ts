import { invoke } from "@tauri-apps/api/core";
import { openPath } from "@tauri-apps/plugin-opener";

type MediaProbe = {
  kind: "microphone" | "camera" | "screen";
  stream: MediaStream;
};

let activeProbe: MediaProbe | null = null;
let webRtcStream: MediaStream | null = null;
let webRtcPeers: RTCPeerConnection[] = [];

const statusElement = document.querySelector<HTMLOutputElement>("#media-status");
const devicesElement = document.querySelector<HTMLOutputElement>("#media-devices");
const videoElement = document.querySelector<HTMLVideoElement>("#media-preview");
const webRtcStatusElement =
  document.querySelector<HTMLOutputElement>("#webrtc-status");
const remoteVideoElement =
  document.querySelector<HTMLVideoElement>("#webrtc-remote-video");
const remoteAudioElement =
  document.querySelector<HTMLAudioElement>("#webrtc-remote-audio");
const offerSdpElement =
  document.querySelector<HTMLTextAreaElement>("#manual-offer-sdp");
const answerSdpElement =
  document.querySelector<HTMLTextAreaElement>("#manual-answer-sdp");
const diagnosticLogElement =
  document.querySelector<HTMLPreElement>("#diagnostic-log");
const diagnosticPathElement =
  document.querySelector<HTMLOutputElement>("#diagnostic-path");

const diagnosticEntries: string[] = [];
let savedDiagnosticPath: string | null = null;

function logDiagnostic(message: string): void {
  const timestamp = new Date().toLocaleTimeString();
  const entry = `[${timestamp}] ${message}`;
  diagnosticEntries.push(entry);
  if (diagnosticEntries.length > 100) {
    diagnosticEntries.shift();
  }
  if (diagnosticLogElement) {
    diagnosticLogElement.textContent = diagnosticEntries.join("\n");
  }
  console.log(entry);
}

function setView(view: string): void {
  document.querySelectorAll<HTMLElement>(".page-view").forEach((page) => {
    page.classList.toggle("active", page.dataset.page === view);
  });
  document.querySelectorAll<HTMLButtonElement>(".nav-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  logDiagnostic(`view changed: ${view}`);
}

async function saveDiagnosticLog(): Promise<void> {
  const log = diagnosticEntries.join("\n");
  logDiagnostic("saving diagnostic log...");

  try {
    const path = await invoke<string>("save_diagnostic_log", { log });
    savedDiagnosticPath = path;
    if (diagnosticPathElement) {
      diagnosticPathElement.textContent = path;
    }
    logDiagnostic(`diagnostic log saved: ${path}`);
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    logDiagnostic(`diagnostic log save failed: ${detail}`);
  }
}

async function openDiagnosticLog(): Promise<void> {
  if (!savedDiagnosticPath) {
    logDiagnostic("diagnostic log has not been saved");
    return;
  }

  try {
    await openPath(savedDiagnosticPath);
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    logDiagnostic(`diagnostic log open failed: ${detail}`);
  }
}

function setStatus(message: string): void {
  logDiagnostic(`media status: ${message}`);
  if (statusElement) {
    statusElement.textContent = message;
  }
}

function setWebRtcStatus(message: string): void {
  logDiagnostic(`webrtc status: ${message}`);
  if (webRtcStatusElement) {
    webRtcStatusElement.textContent = message;
  }
}

function stopWebRtc(): void {
  webRtcPeers.forEach((peer) => peer.close());
  webRtcPeers = [];
  webRtcStream?.getTracks().forEach((track) => track.stop());
  webRtcStream = null;
  if (remoteVideoElement) {
    remoteVideoElement.srcObject = null;
  }
  if (remoteAudioElement) {
    remoteAudioElement.srcObject = null;
  }
}

function stopActiveProbe(): void {
  activeProbe?.stream.getTracks().forEach((track) => track.stop());
  activeProbe = null;
  if (videoElement) {
    videoElement.srcObject = null;
  }
}

function stopAllMedia(): void {
  stopActiveProbe();
  stopWebRtc();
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
  stopAllMedia();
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
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    setStatus(`${kind} failed\n${detail}`);
  }
}

async function enumerateDevices(): Promise<void> {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    if (devicesElement) {
      devicesElement.textContent = devices
        .map(
          (device) =>
            `${device.kind}: ${device.label || "permission required"} (${device.deviceId || "unknown"})`,
        )
        .join("\n");
    }
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    if (devicesElement) {
      devicesElement.textContent = detail;
    }
  }
}

function createPeerConnection(): RTCPeerConnection {
  const peer = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });

  peer.addEventListener("icecandidate", (event) => {
    if (event.candidate) {
      setWebRtcStatus(
        `ICE candidate: ${event.candidate.type || "unknown"} ${event.candidate.address || ""}`,
      );
    }
  });

  return peer;
}

function waitForPeerConnection(peer: RTCPeerConnection): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      peer.removeEventListener("connectionstatechange", checkState);
      reject(new Error("WebRTC connection timeout"));
    }, 30_000);

    const checkState = (): void => {
      if (peer.connectionState === "connected") {
        window.clearTimeout(timeout);
        peer.removeEventListener("connectionstatechange", checkState);
        resolve();
      } else if (
        peer.connectionState === "failed" ||
        peer.connectionState === "closed"
      ) {
        window.clearTimeout(timeout);
        peer.removeEventListener("connectionstatechange", checkState);
        reject(new Error(`WebRTC connection ${peer.connectionState}`));
      }
    };

    peer.addEventListener("connectionstatechange", checkState);
    checkState();
  });
}

function waitForIceGathering(peer: RTCPeerConnection): Promise<void> {
  return new Promise((resolve, reject) => {
    let candidateFallbackTimeout: number | undefined;
    const timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("ICE gathering timeout"));
    }, 15_000);

    const checkState = (): void => {
      if (peer.iceGatheringState === "complete") {
        cleanup();
        resolve();
      }
    };

    const onCandidate = (event: RTCPeerConnectionIceEvent): void => {
      if (!event.candidate) {
        return;
      }
      if (candidateFallbackTimeout !== undefined) {
        window.clearTimeout(candidateFallbackTimeout);
      }
      candidateFallbackTimeout = window.setTimeout(() => {
        cleanup();
        resolve();
      }, 2_000);
    };

    const cleanup = (): void => {
      window.clearTimeout(timeout);
      if (candidateFallbackTimeout !== undefined) {
        window.clearTimeout(candidateFallbackTimeout);
      }
      peer.removeEventListener("icegatheringstatechange", checkState);
      peer.removeEventListener("icecandidate", onCandidate);
    };

    peer.addEventListener("icegatheringstatechange", checkState);
    peer.addEventListener("icecandidate", onCandidate);
    checkState();
  });
}

function attachRemoteStream(peer: RTCPeerConnection): MediaStream {
  const remoteStream = new MediaStream();

  peer.addEventListener("track", (event) => {
    const tracks = event.streams[0]?.getTracks() ?? [event.track];
    tracks.forEach((track) => {
      if (!remoteStream.getTracks().includes(track)) {
        remoteStream.addTrack(track);
      }
    });

    if (remoteVideoElement) {
      remoteVideoElement.srcObject = remoteStream;
      void remoteVideoElement.play().catch(() => undefined);
    }
    if (remoteAudioElement) {
      remoteAudioElement.srcObject = remoteStream;
    }
  });

  return remoteStream;
}

function normalizeSdp(sdp: string): string {
  const trimmed = sdp.trim();
  if (trimmed.includes("\n") || trimmed.includes("\r")) {
    return trimmed.replace(/\r?\n/g, "\r\n");
  }

  const parts: string[] = [];
  let start = 0;
  const markerPattern = /[a-z]=/g;
  let match: RegExpExecArray | null;
  while ((match = markerPattern.exec(trimmed)) !== null) {
    if (match.index <= start) {
      continue;
    }
    parts.push(trimmed.slice(start, match.index));
    start = match.index;
  }
  parts.push(trimmed.slice(start));

  return parts
    .map((line) => line.trim())
    .filter((line) => /^[a-z]=/.test(line))
    .join("\r\n");
}

async function createManualOffer(kind: "microphone" | "screen"): Promise<void> {
  stopAllMedia();
  setWebRtcStatus(`Creating ${kind} offer...`);

  try {
    const stream =
      kind === "microphone"
        ? await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: false,
          })
        : await navigator.mediaDevices.getDisplayMedia({
            audio: true,
            video: true,
          });

    webRtcStream = stream;
    if (videoElement) {
      videoElement.srcObject = stream;
      await videoElement.play().catch(() => undefined);
    }

    const peer = createPeerConnection();
    webRtcPeers = [peer];
    attachRemoteStream(peer);
    stream.getTracks().forEach((track) => peer.addTrack(track, stream));

    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    await waitForIceGathering(peer);

    const sdp = peer.localDescription?.sdp;
    if (!sdp || !offerSdpElement) {
      throw new Error("Offer SDP is unavailable");
    }
    offerSdpElement.value = sdp;
    setWebRtcStatus(
      "Offer ready. Copy it to the other computer, then paste the answer here.",
    );
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    setWebRtcStatus(`Offer creation failed\n${detail}`);
  }
}

async function acceptManualOffer(): Promise<void> {
  stopAllMedia();
  setWebRtcStatus("Accepting offer...");

  try {
    const sdp = normalizeSdp(offerSdpElement?.value ?? "");
    if (!sdp) {
      throw new Error("Paste the remote offer SDP first");
    }

    const peer = createPeerConnection();
    webRtcPeers = [peer];
    attachRemoteStream(peer);

    await peer.setRemoteDescription({ type: "offer", sdp });
    const answer = await peer.createAnswer();
    await peer.setLocalDescription(answer);
    await waitForIceGathering(peer);

    const answerSdp = peer.localDescription?.sdp;
    if (!answerSdp || !answerSdpElement) {
      throw new Error("Answer SDP is unavailable");
    }
    answerSdpElement.value = answerSdp;
    setWebRtcStatus(
      "Answer ready. Copy it to the offer computer. Waiting for connection...",
    );
    await waitForPeerConnection(peer);
    setWebRtcStatus("WebRTC peer connected");
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    setWebRtcStatus(`Offer acceptance failed\n${detail}`);
  }
}

async function applyManualAnswer(): Promise<void> {
  setWebRtcStatus("Applying answer...");

  try {
    const sdp = normalizeSdp(answerSdpElement?.value ?? "");
    if (!sdp) {
      throw new Error("Paste the remote answer SDP first");
    }
    const peer = webRtcPeers[0];
    if (!peer) {
      throw new Error("Create an offer first");
    }

    await peer.setRemoteDescription({ type: "answer", sdp });
    setWebRtcStatus("Answer applied. Waiting for connection...");
    await waitForPeerConnection(peer);
    setWebRtcStatus("WebRTC peer connected");
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    setWebRtcStatus(`Answer application failed\n${detail}`);
  }
}

async function copySdp(element: HTMLTextAreaElement | null): Promise<void> {
  if (!element?.value) {
    setWebRtcStatus("SDP is empty");
    return;
  }

  try {
    await navigator.clipboard.writeText(element.value);
    setWebRtcStatus("SDP copied to clipboard");
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    setWebRtcStatus(`Clipboard copy failed\n${detail}`);
  }
}

async function startWebRtcLoopback(
  kind: "microphone" | "screen",
): Promise<void> {
  stopAllMedia();
  setWebRtcStatus(`Requesting ${kind} for WebRTC...`);

  try {
    const stream =
      kind === "microphone"
        ? await navigator.mediaDevices.getUserMedia({
            audio: true,
            video: false,
          })
        : await navigator.mediaDevices.getDisplayMedia({
            audio: true,
            video: true,
          });

    webRtcStream = stream;
    if (videoElement) {
      videoElement.srcObject = stream;
      await videoElement.play().catch(() => undefined);
    }

    const localPeer = createPeerConnection();
    const remotePeer = createPeerConnection();
    webRtcPeers = [localPeer, remotePeer];

    const remoteStream = new MediaStream();
    remotePeer.addEventListener("track", (event) => {
      event.streams[0]?.getTracks().forEach((track) => {
        remoteStream.addTrack(track);
      });
      if (event.streams.length === 0) {
        remoteStream.addTrack(event.track);
      }
      if (remoteVideoElement) {
        remoteVideoElement.srcObject = remoteStream;
        void remoteVideoElement.play().catch(() => undefined);
      }
      if (remoteAudioElement) {
        remoteAudioElement.srcObject = remoteStream;
      }
    });

    localPeer.addEventListener("icecandidate", (event) => {
      if (event.candidate) {
        void remotePeer.addIceCandidate(event.candidate).catch(() => undefined);
      }
    });
    remotePeer.addEventListener("icecandidate", (event) => {
      if (event.candidate) {
        void localPeer.addIceCandidate(event.candidate).catch(() => undefined);
      }
    });

    stream
      .getTracks()
      .forEach((track) => localPeer.addTrack(track, stream));

    const offer = await localPeer.createOffer();
    await localPeer.setLocalDescription(offer);
    await remotePeer.setRemoteDescription(offer);

    const answer = await remotePeer.createAnswer();
    await remotePeer.setLocalDescription(answer);
    await localPeer.setRemoteDescription(answer);

    await Promise.all([
      waitForPeerConnection(localPeer),
      waitForPeerConnection(remotePeer),
    ]);

    setWebRtcStatus(
      `WebRTC loopback connected\n${describeTracks(stream)}\nremote tracks: ${remoteStream.getTracks().length}`,
    );
  } catch (error) {
    const detail =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);
    setWebRtcStatus(`WebRTC loopback failed\n${detail}`);
  }
}

document.querySelector("#probe-microphone")?.addEventListener("click", () => {
  logDiagnostic("button click: probe-microphone");
  void startProbe("microphone", () =>
    navigator.mediaDevices.getUserMedia({ audio: true, video: false }),
  );
});

document.querySelector("#probe-camera")?.addEventListener("click", () => {
  logDiagnostic("button click: probe-camera");
  void startProbe("camera", () =>
    navigator.mediaDevices.getUserMedia({ audio: false, video: true }),
  );
});

document.querySelector("#probe-screen")?.addEventListener("click", () => {
  logDiagnostic("button click: probe-screen");
  void startProbe("screen", () =>
    navigator.mediaDevices.getDisplayMedia({ audio: true, video: true }),
  );
});

document.querySelector("#stop-probe")?.addEventListener("click", () => {
  logDiagnostic("button click: stop-probe");
  stopAllMedia();
  setStatus("Stopped");
  setWebRtcStatus("Stopped");
});

document.querySelector("#enumerate-devices")?.addEventListener("click", () => {
  logDiagnostic("button click: enumerate-devices");
  void enumerateDevices();
});

document
  .querySelector("#webrtc-microphone")
  ?.addEventListener("click", () => {
    logDiagnostic("button click: webrtc-microphone");
    void startWebRtcLoopback("microphone");
  });

document.querySelector("#webrtc-screen")?.addEventListener("click", () => {
  logDiagnostic("button click: webrtc-screen");
  void startWebRtcLoopback("screen");
});

document.querySelector("#play-webrtc")?.addEventListener("click", () => {
  logDiagnostic("button click: play-webrtc");
  if (remoteAudioElement) {
    void remoteAudioElement.play().catch((error: unknown) => {
      const detail =
        error instanceof Error
          ? `${error.name}: ${error.message}`
          : String(error);
      setWebRtcStatus(`Remote audio playback failed\n${detail}`);
    });

  }
});

document
  .querySelector("#manual-offer-microphone")
  ?.addEventListener("click", () => {
    logDiagnostic("button click: manual-offer-microphone");
    void createManualOffer("microphone");
  });

document
  .querySelector("#manual-offer-screen")
  ?.addEventListener("click", () => {
    logDiagnostic("button click: manual-offer-screen");
    void createManualOffer("screen");
  });

document
  .querySelector("#manual-accept-offer")
  ?.addEventListener("click", () => {
    logDiagnostic("button click: manual-accept-offer");
    void acceptManualOffer();
  });

document
  .querySelector("#manual-apply-answer")
  ?.addEventListener("click", () => {
    logDiagnostic("button click: manual-apply-answer");
    void applyManualAnswer();
  });

document.querySelector("#manual-copy-offer")?.addEventListener("click", () => {
  logDiagnostic("button click: manual-copy-offer");
  void copySdp(offerSdpElement);
});

document.querySelector("#manual-copy-answer")?.addEventListener("click", () => {
  logDiagnostic("button click: manual-copy-answer");
  void copySdp(answerSdpElement);
});

document.querySelector("#clear-diagnostic-log")?.addEventListener("click", () => {
  diagnosticEntries.length = 0;
  if (diagnosticLogElement) {
    diagnosticLogElement.textContent = "";
  }
  logDiagnostic("diagnostic log cleared");
});

document.querySelectorAll<HTMLButtonElement>(".nav-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.view) {
      setView(button.dataset.view);
    }
  });
});

document
  .querySelectorAll<HTMLButtonElement>("[data-open-view]")
  .forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.openView) {
        setView(button.dataset.openView);
      }
    });
  });

document
  .querySelector("#save-diagnostic-log")
  ?.addEventListener("click", () => {
    void saveDiagnosticLog();
  });

document
  .querySelector("#open-diagnostic-log")
  ?.addEventListener("click", () => {
    void openDiagnosticLog();
  });

window.addEventListener("error", (event) => {
  logDiagnostic(`window error: ${event.message}`);
});

window.addEventListener("unhandledrejection", (event) => {
  const reason =
    event.reason instanceof Error
      ? `${event.reason.name}: ${event.reason.message}`
      : String(event.reason);
  logDiagnostic(`unhandled rejection: ${reason}`);
});

window.addEventListener("beforeunload", stopAllMedia);

setStatus("Media APIs available");
logDiagnostic("script loaded");
