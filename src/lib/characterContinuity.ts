/** Capture the real last frame of a saved animation for the next shot's first-frame reference. */
export function captureClipEnd(url: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.crossOrigin = "anonymous"; video.muted = true; video.playsInline = true; video.preload = "auto";
    const clean = () => { video.onloadeddata = null; video.onseeked = null; video.onerror = null; video.pause(); video.removeAttribute("src"); video.load(); };
    video.onerror = () => { clean(); reject(new Error("Couldn't read the previous animation's ending.")); };
    const capture = () => {
      const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      try {
        canvas.getContext("2d")!.drawImage(video, 0, 0);
        canvas.toBlob((blob) => { clean(); if (blob) resolve(blob); else reject(new Error("Couldn't capture the previous animation's ending.")); }, "image/png");
      } catch { clean(); reject(new Error("Couldn't capture the previous animation's ending.")); }
    };
    video.onloadeddata = () => {
      video.onloadeddata = null;
      if (!Number.isFinite(video.duration) || video.duration <= 0) { clean(); reject(new Error("The previous animation has no readable ending.")); return; }
      const target = Math.max(0, video.duration - 0.08);
      if (typeof video.requestVideoFrameCallback === "function") {
        // seeked can arrive before the new frame is presented to canvas; wait for the actual decoded ending.
        const presented = (_now: number, metadata: VideoFrameCallbackMetadata) => {
          if (metadata.mediaTime >= target - 0.12) capture();
          else video.requestVideoFrameCallback(presented);
        };
        video.requestVideoFrameCallback(presented);
      } else video.onseeked = () => requestAnimationFrame(() => requestAnimationFrame(capture));
      video.currentTime = target;
      // A detached paused video may not present a frame callback. Muted playback advances the decoder at the seek target.
      void video.play().catch(() => { clean(); reject(new Error("Couldn't decode the previous animation's ending.")); });
    };
    video.src = url; video.load();
  });
}