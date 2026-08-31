# Currency Recognition Model

Drishti's currency recognition uses a model trained with **Google Teachable Machine** — no ML code required, and it trains in minutes.

## How to train it

1. Go to https://teachablemachine.withgoogle.com/train/image
2. Create one class per denomination you want to support, e.g. `10`, `20`, `50`, `100`, `200`, `500`.
   - Use the class name exactly as the number (e.g. `500`, not `500 rupees`) — this becomes the spoken label.
3. For each class, capture 30–50 photos of that note using your webcam directly in Teachable Machine, from different angles, lighting conditions, and with the note held in different orientations. More variety = better accuracy.
4. Click **Train Model**.
5. Click **Export Model** → **Tensorflow.js** tab → **Download**.
6. This downloads a `.zip` containing `model.json`, one or more `weights.bin` files, and `metadata.json`.
7. Extract all of those files directly into this folder (`models/currency-model/`), replacing this README's placeholder position — final structure should look like:
   ```
   models/currency-model/
     model.json
     weights.bin
     metadata.json
   ```
8. Refresh the app — the "Recognize currency" button will now use your trained model.

## Notes

- Retrain any time by repeating the steps above — no code changes needed, since `currency.js` reads labels dynamically from `metadata.json`.
- If you don't have physical currency notes to photograph, print or display clear images of notes on a second screen and photograph those instead — accuracy will be lower but it's enough for a hackathon demo.
- For the real submission, be transparent that this is a small-sample MVP classifier — that's expected at this stage and shows the team understands the model's limitations.
