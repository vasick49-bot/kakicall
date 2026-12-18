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

function setStatus(message: string): void {
  if (statusElement) {
    statusElement.textContent = message;
  }
}

function setWebRtcStatus(message: string): void {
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
    }, 15_000);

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
  stopAllMedia();
  setStatus("Stopped");
  setWebRtcStatus("Stopped");
});

document.querySelector("#enumerate-devices")?.addEventListener("click", () => {
  void enumerateDevices();
});

document
  .querySelector("#webrtc-microphone")
  ?.addEventListener("click", () => {
    void startWebRtcLoopback("microphone");
  });

document.querySelector("#webrtc-screen")?.addEventListener("click", () => {
  void startWebRtcLoopback("screen");
});

document.querySelector("#play-webrtc")?.addEventListener("click", () => {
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

window.addEventListener("beforeunload", stopAllMedia);

setStatus("Media APIs available");
