# Nidana.AI — Hackathon Submission Text

## GitHub repo

Paste after pushing:

```text
https://github.com/YOUR_USERNAME/nidana-ai
```

## Working prototype link

Paste after deployment:

```text
https://YOUR_USERNAME.github.io/nidana-ai/
```

Alternative Netlify format:

```text
https://nidana-ai-command-center.netlify.app/
```

## Brief description of solution

Nidana.AI is a voice-first AI command center for public clinics and PHCs. In busy clinics, nurses and staff often do not have time to update separate forms for patient queue, medicine stock and bed status while handling patients. Nidana.AI solves this by allowing staff to speak or type one natural note, such as “Patient Leela arrived with high fever, gave 2 paracetamol tablets, shifted to General Ward Bed 4.”

The system converts that note into structured clinic-operations data: patient name, symptoms mentioned, medicine used, quantity, ward, bed number and urgency flag. Before anything is saved, staff must review and edit the extracted fields. Only after human confirmation does the dashboard update the patient queue, medicine inventory, bed map, low-stock alerts and audit log.

Nidana.AI is not an AI doctor. It does not diagnose, prescribe or recommend treatment. It is an operational intelligence layer that helps public clinics capture data faster, detect shortages earlier and maintain better real-time visibility.

## Technologies used

- HTML5, CSS3 and JavaScript for the frontend prototype
- LocalStorage for demo persistence and offline-friendly state handling
- Rule-based fallback parser for reliable demo execution
- Optional Google Gemini API integration for LLM-based structured JSON extraction
- Web Speech API for optional voice input in supported browsers
- GitHub Pages / Netlify / Vercel for static deployment
- Human-in-the-loop review flow for safer healthcare operations

## What is built in the prototype

- Nurse note input screen
- Optional voice input
- AI/structured parser output as JSON
- Editable review-and-confirm card
- Live PHC command center dashboard
- Queue update
- Medicine stock deduction
- Low-stock alerts
- Bed occupancy update
- Audit log with original note and reviewed structured data
- Static future-scope card for cross-clinic resource routing

## Demo sentence

```text
Patient Leela arrived with high fever, gave 2 paracetamol tablets, shifted to General Ward Bed 4.
```

## 30-second pitch

Rural clinic staff lose critical patient and stock data because they do not have time to fill three forms per patient. Nidana.AI lets them speak or type one sentence and turns it into structured data instantly: patient queue, medicine stock, bed status and alerts, all updated live after human confirmation. No diagnosis, no prescription — just operational data that used to get lost, captured in real time.

## 2-minute pitch

Nidana.AI is a voice-first AI command center for public clinics. The problem we are solving is not diagnosis. The problem is that clinic operations data is captured late, manually, or not at all because frontline staff are already overloaded.

With Nidana.AI, a nurse can say one sentence: “Patient Leela arrived with high fever, gave 2 paracetamol tablets, shifted to General Ward Bed 4.” The system extracts structured fields like patient name, symptoms mentioned, medicine used, quantity, ward and bed number. The nurse can review and edit the extracted card before saving. Only after confirmation does the dashboard update the queue, stock, bed occupancy and alerts.

This makes the product safer because the AI never makes clinical decisions and never writes unreviewed data. It is not an AI doctor; it is an operational intelligence layer for PHCs. The impact is faster data capture, earlier shortage detection, better bed visibility and a clear audit trail for every update.

## Judge Q&A answers

**How is this different from a chatbot?**  
A chatbot converses. Nidana.AI captures one operational note and converts it directly into structured clinic state changes.

**What if the AI parses incorrectly?**  
Nothing saves automatically. Staff review and edit every extracted field before confirming.

**Is this medically safe?**  
Yes, because it does not diagnose, prescribe or recommend treatment. It only structures operational data from staff notes.

**What about patient privacy?**  
The prototype uses dummy data only. Production would require consent, minimal data collection, access control and secure storage.

**Why not just use forms?**  
Forms are slow during patient care. One spoken or typed sentence is faster and easier for overloaded clinic staff.

**What would you build next?**  
Offline sync, multilingual input, WhatsApp access for community health workers and human-approved cross-clinic resource routing.
