# Mandi Whisper Prototype

Voice-first, mobile-oriented demo for farmers negotiating produce prices. This prototype runs with no API keys and uses clearly labelled sample prices.

## Start

```bash
docker compose up --build
```
Then open http://localhost:3000. Stop with `Ctrl+C` (or `docker compose down`).

## Voice

Use Chrome/Chromium and grant microphone permission. Browser speech recognition support is browser/platform-dependent. If unavailable, tap the preset demo chips or enter a phrase in the text box. For a phone, a deployed HTTPS URL is generally required for microphone permissions. On a friend's computer, `localhost` works when the browser is on that same computer.

## Demo phrases

- `Tomato, 40 quintal, he is offering 900` → Low, counter around ₹1,150
- `Onion, 20 quintal, he is offering 1200`
- `Potato, 15 quintal, he is offering 800`

Sample values are not live AGMARKNET prices. This prototype is a demonstration, not trading or financial advice. It does not account for crop quality, transport costs or urgency.

## Features

- Browser speech recognition (Chrome support varies) with language selector for English, Tamil and Hindi
- Demo chips and typed input as fallback
- Seeded sample ranges for tomato, onion, potato, paddy and banana
- Price verdict and counter-offer logic
- Sales log saved locally in the browser
- Docker Compose, no required keys or `.env`

The speech parser currently handles simple English crop names and numeric phrases. Tamil/Hindi UI and speech output are provided where the browser supports them, but speech parsing and number/crop extraction in those languages are not yet robust. No real market data integration or server-side Whisper transcription is implemented.
