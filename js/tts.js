/**
 * Drishti Text-to-Speech
 * Browser Web Speech API. No API key required.
 */
const DrishtiTTS = (() => {
  const synth = window.speechSynthesis;
  let voices = [];

  function loadVoices() {
    voices = synth.getVoices() || [];
  }

  loadVoices();
  if ("onvoiceschanged" in synth) synth.onvoiceschanged = loadVoices;

  function pickVoice(lang) {
    const exact = voices.find(v => v.lang.toLowerCase() === lang.toLowerCase());
    const sameLanguage = voices.find(v => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
    const englishIndia = voices.find(v => v.lang.toLowerCase() === "en-in");
    return exact || sameLanguage || englishIndia || voices[0] || null;
  }

  function speak(text, lang = "en-IN") {
    if (!text || !("speechSynthesis" in window)) return false;

    const cleanText = String(text).trim();
    if (!cleanText) return false;

    try {
      synth.cancel();

      // Chrome can occasionally ignore the first utterance if it is queued
      // immediately after cancel(). A tiny delay makes it much more reliable.
      setTimeout(() => {
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = lang;
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        const voice = pickVoice(lang);
        if (voice) utterance.voice = voice;

        utterance.onstart = () => console.log("🔊 Drishti:", cleanText);
        utterance.onerror = (e) => console.error("TTS error:", e.error);

        synth.speak(utterance);
      }, 80);

      return true;
    } catch (error) {
      console.error("TTS failed:", error);
      return false;
    }
  }

  function stop() {
    if ("speechSynthesis" in window) synth.cancel();
  }

  function isSpeaking() {
    return "speechSynthesis" in window && synth.speaking;
  }

  return { speak, stop, isSpeaking, loadVoices };
})();
