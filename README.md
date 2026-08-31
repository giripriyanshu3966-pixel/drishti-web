# Drishti — See the World Through Sound

AI-powered voice-first assistant for visually impaired users, built for **Build with Bharat 2.0** by Team NayiDisha.

Drishti runs almost entirely in the browser — point your camera at the world and it detects objects, reads text, and recognizes Indian currency, speaking every result aloud. A press-and-hold SOS instantly shares your live location with trusted contacts.

## Team

- Aaditi Sachdeva (Team Lead) — PSIT, Kanpur
- Priyanshu Giri — AKGEC, Ghaziabad

## Tech Stack

| Layer | Technology |
|---|---|
| Object Detection | TensorFlow.js + COCO-SSD (pre-trained, runs client-side) |
| OCR | Tesseract.js (English + Hindi) |
| Currency Recognition | Custom model trained via Google Teachable Machine, exported to TensorFlow.js |
| Text-to-Speech | Web Speech API (built into the browser) |
| Emergency SOS | Browser Geolocation API + minimal Node/Express backend + Twilio SMS |

## Project Structure

```
drishti-web/
├── index.html              # Main page
├── css/
│   └── style.css
├── js/
│   ├── tts.js               # Text-to-speech (Web Speech API)
│   ├── detection.js         # Object detection (TensorFlow.js / COCO-SSD)
│   ├── ocr.js                # OCR (Tesseract.js)
│   ├── currency.js           # Currency recognition (Teachable Machine model)
│   ├── sos.js                 # Emergency SOS (geolocation + backend call)
│   └── app.js                  # Wires buttons to modules, main controller
├── models/
│   └── currency-model/          # Drop your trained model files here — see its README
├── server/                        # Minimal backend, ONLY for real SOS SMS delivery
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## Running the Frontend (core features — no backend needed)

The detection, OCR, and currency features work as a **pure static site** — no server, no build step.

**Option A — just open it:**
Open `index.html` directly in Chrome/Edge. (Camera access may be restricted on `file://` URLs in some browsers — if so, use Option B.)

**Option B — local server (recommended):**
```bash
# from the drishti-web/ folder
python3 -m http.server 8080
# then open http://localhost:8080
```

**Option C — deploy for free (best for demo day):**
Push this repo to GitHub, then enable **GitHub Pages** (Settings → Pages → deploy from `main` branch). You'll get a public HTTPS link judges can open directly — no laptop dependency.

## Running the SOS Backend (optional, for real SMS)

Without this, pressing SOS still works in "demo mode" (shows the location on-screen). To send real SMS via Twilio:

```bash
cd server
npm install
cp .env.example .env
# edit .env with your real Twilio SID, auth token, and phone number
npm start
```

## Setting Up Currency Recognition

See [`models/currency-model/README.md`](models/currency-model/README.md) — train a model in Google Teachable Machine (a few minutes, no code) and drop the exported files into that folder.

## Known Limitations (Hackathon MVP Scope)

- Object detection is limited to the 80 COCO classes — not yet Indian-context-specific.
- OCR accuracy drops with blur, glare, or handwritten text.
- Currency recognition accuracy depends on how much training data you capture in Teachable Machine.
- SOS backend requires a running server + Twilio credentials for real SMS; otherwise runs in demo mode.

## Roadmap (SIH Expansion)

- Obstacle detection + depth estimation
- Multilingual voice assistance (Hindi + regional languages)
- Accessible navigation & public transport recognition
- Crowd-sourced hazard map
- Offline/low-connectivity mode

## License

Built for Build with Bharat 2.0 hackathon submission.
