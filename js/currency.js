/**
 * Drishti Indian Currency Recognition
 * Uses the user's exported Teachable Machine TensorFlow.js model.
 */

const DrishtiCurrency = (() => {
  const MODEL_URL = "models/currency-model/model.json";
  const METADATA_URL = "models/currency-model/metadata.json";

  let model = null;
  let labels = [];

  async function loadModel() {
    if (!model) {
      model = await tf.loadLayersModel(MODEL_URL);

      const response = await fetch(METADATA_URL);
      const metadata = await response.json();

      labels = metadata.labels || [];
    }

    return model;
  }

  async function recognizeCurrency(canvasElement) {
    try {
      await loadModel();
    } catch (err) {
      console.error("Currency model error:", err);
      return "Currency model is not available yet. Please add the trained currency model.";
    }

    const tensor = tf.browser
      .fromPixels(canvasElement)
      .resizeNearestNeighbor([224, 224])
      .toFloat()
      .div(255)
      .expandDims();

    const prediction = model.predict(tensor);
    const scores = await prediction.data();

    tensor.dispose();
    prediction.dispose();

    const bestIndex = scores.indexOf(Math.max(...scores));
    const denomination = labels[bestIndex];

    if (!denomination) {
      return "I could not recognize the currency.";
    }

    return `${denomination} rupees.`;
  }

  return { loadModel, recognizeCurrency };
})();
