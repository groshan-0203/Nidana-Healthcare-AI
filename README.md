# Nidana.AI — Voice-first AI Command Center for Public Clinics

Nidana.AI is a hackathon-ready prototype for the **Build with AI: Code for Communities — Healthcare Track**.

It converts one natural nurse note into structured clinic operations data: patient queue, medicine stock, bed status, low-stock alerts and audit logs. The prototype is intentionally **not an AI doctor**. It does not diagnose, prescribe or recommend treatment. Every AI/structured extraction must be reviewed and confirmed by a human before it updates the dashboard.

## Demo flow

Use this sample note:

> Patient Leela arrived with high fever, gave 2 paracetamol tablets, shifted to General Ward Bed 4.

Expected flow:

1. Nurse enters or speaks a note.
2. Parser extracts structured JSON.
3. Staff reviews and edits extracted fields.
4. Staff clicks **Confirm and save**.
5. Dashboard updates queue, medicine inventory, bed status, alerts and audit log.

## Features built

- Text input for nurse notes
- Optional browser voice input using Web Speech API
- Structured JSON parser with deterministic fallback
- Optional Gemini API parser for live LLM extraction
- Mandatory human edit/confirm screen before save
- Live single-clinic dashboard
- Patient queue tracking
- Medicine stock deduction
- Low-stock alert generation
- Bed occupancy map
- Audit log with raw note + reviewed JSON
- Simulated future-scope resource-router card
- Fully static frontend, deployable on GitHub Pages, Netlify or Vercel

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- LocalStorage for demo persistence
- Web Speech API for optional voice input
- Optional Google Gemini API for LLM-based JSON extraction
- GitHub Pages / Netlify / Vercel for deployment

## Run locally

Because this is a static web app, you can open `index.html` directly in a browser.

For a cleaner local server:

```bash
python -m http.server 5173
```

Then open:

```text
http://localhost:5173
```

## Optional Gemini API setup

The app works without any API key using its built-in fallback parser.

For a live Gemini parsing demo:

1. Open the app.
2. Click **API settings**.
3. Paste your Gemini API key.
4. Keep the default model or enter your preferred available model.
5. Click **Save locally**.

Important: do **not** commit API keys to GitHub. This demo stores the key only in your browser localStorage.

## Deploy using GitHub Pages

1. Create a new public GitHub repo named `nidana-ai`.
2. Upload/push all files from this folder.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/root`.
6. Save.
7. Your prototype link will become:

```text
https://YOUR_USERNAME.github.io/nidana-ai/
```

## Deploy using Netlify

Fastest method:

1. Go to Netlify Drop.
2. Drag and drop this entire project folder or the zip file.
3. Netlify gives a live prototype URL immediately.
4. Rename the site to something like `nidana-ai-command-center`.

## Submission-ready description

Nidana.AI is a voice-first operational intelligence layer for public clinics. It helps nurses and PHC staff convert a single natural voice/text note into structured operational data such as patient queue, medicine stock, bed status and shortage alerts. The system deliberately avoids diagnosis, prescription and treatment advice. Every parsed output is editable, reviewed and confirmed by a human before the dashboard updates, making it safer and more practical for resource-constrained clinics.

## Safety note

This is a prototype using dummy data only. It is not intended for real clinical decision-making. It should not be used with real patient data unless privacy, consent, authentication, security and clinical governance requirements are implemented.
