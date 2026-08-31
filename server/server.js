/**
 * Minimal backend — only exists to send SOS SMS alerts via Twilio.
 * Everything else in Drishti (detection, OCR, currency, TTS) runs
 * entirely in the browser and does NOT need this server.
 *
 * Run with: node server.js  (after `npm install` and setting up .env)
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const twilio = require("twilio");

const app = express();
app.use(cors());
app.use(express.json());

const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

app.post("/api/sos", async (req, res) => {
  const { location, contacts, timestamp } = req.body;

  if (!location || !contacts || contacts.length === 0) {
    return res.status(400).json({ ok: false, message: "Missing location or contacts." });
  }

  const mapsLink = `https://maps.google.com/?q=${location.lat},${location.lng}`;
  const message = `Drishti SOS: Your contact needs help. Live location: ${mapsLink} (sent ${new Date(timestamp).toLocaleTimeString()})`;

  try {
    await Promise.all(
      contacts.map((contact) =>
        client.messages.create({
          body: message,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: contact.phone,
        })
      )
    );
    res.json({ ok: true, message: "SOS sent to all trusted contacts." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: "Failed to send SOS: " + err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Drishti SOS backend running on port ${PORT}`));
