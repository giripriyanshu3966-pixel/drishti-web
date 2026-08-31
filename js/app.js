/**
 * Drishti App Controller
 * Camera + live object detection + OCR + currency + SOS + voice.
 */

const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const resultDiv = document.getElementById("result");
const sosStatus = document.getElementById("sos-status");

const TRUSTED_CONTACTS = [
  { name: "Emergency Contact", phone: "+91XXXXXXXXXX" }
];

function updateResult(text) {
  if (!resultDiv) return;

  // Works with the redesigned result card as well as the old one.
  const p = resultDiv.querySelector("p");
  if (p) {
    p.textContent = text;
  } else {
    resultDiv.innerText = text;
  }
}

function showAndSpeak(text, lang = "en-IN") {
  updateResult(text);
  DrishtiTTS.speak(text, lang);
}

async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) {
    updateResult("Camera is not supported by this browser.");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: 1280 },
        height: { ideal: 720 }
      },
      audio: false
    });

    video.srcObject = stream;

    await video.play();

    console.log("✅ Camera started");

    // Start REAL continuous object detection.
    DrishtiDetection.startLiveDetection(video, (objects) => {
      const count = objects.length;

      if (count > 0) {
        document.body.classList.add("objects-detected");
      } else {
        document.body.classList.remove("objects-detected");
      }
    });

  } catch (err) {
    console.error("Camera error:", err);

    updateResult(
      "Camera access is required. Click the camera icon in Chrome's address bar and allow camera access, then reload."
    );
  }
}

function captureFrame() {
  if (!video.videoWidth || !video.videoHeight) {
    throw new Error("Camera is not ready yet.");
  }

  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext("2d");
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  return canvas;
}


// ------------------------------------
// WHAT'S IN FRONT?
// ------------------------------------
document.getElementById("btn-detect")?.addEventListener("click", async () => {
  try {
    showAndSpeak("Looking...");

    const description = await DrishtiDetection.describeScene(video);

    showAndSpeak(description);
  } catch (error) {
    console.error(error);
    showAndSpeak("Sorry, I could not analyze the camera right now.");
  }
});


// ------------------------------------
// READ THIS
// ------------------------------------
document.getElementById("btn-ocr")?.addEventListener("click", async () => {
  try {
    showAndSpeak("Reading...");

    const frame = captureFrame();
    const text = await DrishtiOCR.readText(frame);

    showAndSpeak(text);
  } catch (error) {
    console.error(error);
    showAndSpeak("I could not read the text.");
  }
});


// ------------------------------------
// RECOGNIZE CURRENCY
// ------------------------------------
document.getElementById("btn-currency")?.addEventListener("click", async () => {
  try {
    showAndSpeak("Checking currency...");

    const frame = captureFrame();
    const result = await DrishtiCurrency.recognizeCurrency(frame);

    showAndSpeak(result);
  } catch (error) {
    console.error(error);
    showAndSpeak("I could not recognize the currency.");
  }
});


// ------------------------------------
// CAMERA MIC / VOICE TEST
// ------------------------------------
document.querySelector(".camera-mic")?.addEventListener("click", () => {
  showAndSpeak(
    "Hello. I am Drishti. Object detection is active. I will tell you what I can see."
  );
});


// ------------------------------------
// SOS — press and hold
// ------------------------------------
let sosTimer = null;
const sosButton = document.getElementById("btn-sos");

function startSOSHold(event) {
  event?.preventDefault();

  if (sosTimer) clearTimeout(sosTimer);

  if (sosStatus) {
    sosStatus.innerText = "Hold to confirm emergency SOS...";
  }

  sosTimer = setTimeout(async () => {
    if (sosStatus) sosStatus.innerText = "Sending SOS...";

    try {
      const result = await DrishtiSOS.triggerSOS(TRUSTED_CONTACTS);

      if (sosStatus) sosStatus.innerText = result.message;
      DrishtiTTS.speak(result.message);
    } catch (error) {
      console.error("SOS error:", error);

      const message = "SOS could not be triggered.";
      if (sosStatus) sosStatus.innerText = message;
      DrishtiTTS.speak(message);
    }
  }, 1500);
}

function cancelSOSHold() {
  if (sosTimer) {
    clearTimeout(sosTimer);
    sosTimer = null;
  }

  if (sosStatus && sosStatus.innerText === "Hold to confirm emergency SOS...") {
    sosStatus.innerText = "";
  }
}

if (sosButton) {
  sosButton.addEventListener("pointerdown", startSOSHold);
  sosButton.addEventListener("pointerup", cancelSOSHold);
  sosButton.addEventListener("pointercancel", cancelSOSHold);
  sosButton.addEventListener("pointerleave", cancelSOSHold);
}


// ------------------------------------
// START
// ------------------------------------
window.addEventListener("load", () => {
  startCamera();

  // Preload voices and the detection model.
  DrishtiTTS.loadVoices();
  DrishtiDetection.loadModel().catch(console.error);
});
