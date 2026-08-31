/**
 * Drishti OCR
 * Uses Tesseract.js to read English + Hindi text from a camera frame.
 */

const DrishtiOCR = (() => {
  async function readText(canvasElement) {
    try {
      const { data } = await Tesseract.recognize(
        canvasElement,
        "eng+hin",
        {
          logger: () => {}
        }
      );

      const text = data.text.trim().replace(/\s+/g, " ");

      return text.length > 0
        ? `I can read: ${text}`
        : "No readable text found.";
    } catch (error) {
      console.error("OCR error:", error);
      return "I could not read the text. Please hold the camera steady.";
    }
  }

  return { readText };
})();
