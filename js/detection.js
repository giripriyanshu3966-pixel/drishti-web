/**
 * Drishti Object Detection
 * COCO-SSD detects common objects directly from the live camera.
 *
 * This version:
 * - removes all hard-coded/fake CAR/BICYCLE/PERSON labels
 * - continuously detects real objects in the camera
 * - draws a GREEN bounding box around each detected object
 * - writes the detected class name above the box
 */

const DrishtiDetection = (() => {
  let model = null;
  let animationId = null;
  let lastDetection = 0;
  let detecting = false;

  const MIN_SCORE = 0.55;
  const DETECTION_INTERVAL = 350;

  function getOverlay(videoElement) {
    const frame = videoElement.closest(".camera-frame") || videoElement.parentElement;

    let overlay = frame.querySelector("#detection-overlay");

    if (!overlay) {
      overlay = document.createElement("canvas");
      overlay.id = "detection-overlay";
      overlay.setAttribute("aria-hidden", "true");

      Object.assign(overlay.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        zIndex: "7",
        pointerEvents: "none"
      });

      frame.appendChild(overlay);
    }

    return overlay;
  }

  async function loadModel() {
    if (!model) {
      model = await cocoSsd.load();
      console.log("✅ COCO-SSD loaded");
    }
    return model;
  }

  function resizeOverlay(canvas, video) {
    const rect = video.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    return { ctx, width: rect.width, height: rect.height };
  }

  // Convert a COCO-SSD box (video's native coordinates) to the visible
  // object-fit: cover area in the browser.
  function mapBox([x, y, w, h], video, displayW, displayH) {
    const vw = video.videoWidth || 1;
    const vh = video.videoHeight || 1;

    const scale = Math.max(displayW / vw, displayH / vh);
    const renderedW = vw * scale;
    const renderedH = vh * scale;

    const offsetX = (displayW - renderedW) / 2;
    const offsetY = (displayH - renderedH) / 2;

    return {
      x: x * scale + offsetX,
      y: y * scale + offsetY,
      w: w * scale,
      h: h * scale
    };
  }

  function drawPredictions(predictions, video, overlay) {
    const { ctx, width, height } = resizeOverlay(overlay, video);
    ctx.clearRect(0, 0, width, height);

    const visible = predictions.filter(p => p.score >= MIN_SCORE);

    for (const prediction of visible) {
      const box = mapBox(prediction.bbox, video, width, height);

      // Skip boxes that are completely outside the visible camera area.
      if (box.x + box.w < 0 || box.y + box.h < 0 ||
          box.x > width || box.y > height) continue;

      const x = Math.max(0, box.x);
      const y = Math.max(0, box.y);
      const w = Math.min(width - x, box.w);
      const h = Math.min(height - y, box.h);

      // Green detection box
      ctx.strokeStyle = "#39ff88";
      ctx.lineWidth = 2.5;
      ctx.shadowColor = "rgba(57,255,136,.65)";
      ctx.shadowBlur = 8;
      ctx.strokeRect(x, y, w, h);
      ctx.shadowBlur = 0;

      // Label
      const confidence = Math.round(prediction.score * 100);
      const label = `${prettyLabel(prediction.class)} ${confidence}%`;

      ctx.font = "700 12px Inter, Arial, sans-serif";
      const paddingX = 8;
      const labelHeight = 25;
      const labelWidth = ctx.measureText(label).width + paddingX * 2;

      const labelX = Math.max(0, Math.min(x, width - labelWidth));
      const labelY = Math.max(labelHeight, y);

      ctx.fillStyle = "#39ff88";
      roundRect(ctx, labelX, labelY - labelHeight, labelWidth, labelHeight, 6);
      ctx.fill();

      ctx.fillStyle = "#04110a";
      ctx.fillText(label, labelX + paddingX, labelY - 8);
    }

    return visible;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function prettyLabel(label) {
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  async function detect(videoElement) {
    const net = await loadModel();
    return net.detect(videoElement);
  }

  async function describeScene(videoElement) {
    const predictions = await detect(videoElement);
    const visible = predictions.filter(p => p.score >= MIN_SCORE);

    if (!visible.length) {
      return "I couldn't detect any object clearly.";
    }

    const counts = {};
    visible.forEach(p => {
      counts[p.class] = (counts[p.class] || 0) + 1;
    });

    const parts = Object.entries(counts).map(([name, count]) =>
      `${count > 1 ? count + " " : "a "}${prettyLabel(name)}${count > 1 ? "s" : ""}`
    );

    return parts.length === 1
      ? `${parts[0]} is in front of you.`
      : `${parts.join(", ")} are in front of you.`;
  }

  async function startLiveDetection(videoElement, onDetection = null) {
    stopLiveDetection();

    const overlay = getOverlay(videoElement);

    try {
      await loadModel();
    } catch (error) {
      console.error("Object detection model failed:", error);
      return;
    }

    detecting = true;

    async function loop(timestamp) {
      if (!detecting) return;

      if (
        videoElement.readyState >= 2 &&
        videoElement.videoWidth > 0 &&
        timestamp - lastDetection >= DETECTION_INTERVAL
      ) {
        lastDetection = timestamp;

        try {
          const predictions = await detect(videoElement);
          const visible = drawPredictions(predictions, videoElement, overlay);

          if (typeof onDetection === "function") {
            onDetection(visible);
          }
        } catch (error) {
          console.error("Detection error:", error);
        }
      }

      animationId = requestAnimationFrame(loop);
    }

    animationId = requestAnimationFrame(loop);
  }

  function stopLiveDetection() {
    detecting = false;

    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  function clearOverlay(videoElement) {
    const overlay = videoElement
      .closest(".camera-frame")
      ?.querySelector("#detection-overlay");

    if (overlay) {
      overlay.getContext("2d").clearRect(0, 0, overlay.width, overlay.height);
    }
  }

  return {
    loadModel,
    detect,
    describeScene,
    startLiveDetection,
    stopLiveDetection,
    clearOverlay
  };
})();
