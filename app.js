const STORAGE_KEY = "nidana-ai-demo-state-v1";
const SETTINGS_KEY = "nidana-ai-settings-v1";

const DEFAULT_STATE = {
  queue: [],
  inventory: {
    Paracetamol: { current: 5, max: 50, threshold: 4 },
    "ORS Sachets": { current: 46, max: 60, threshold: 8 },
    Bandages: { current: 18, max: 40, threshold: 8 },
    Amoxicillin: { current: 14, max: 30, threshold: 5 },
    "Cough Syrup": { current: 10, max: 20, threshold: 4 }
  },
  beds: {
    "General Ward": {
      "Bed 1": "occupied",
      "Bed 2": "empty",
      "Bed 3": "occupied",
      "Bed 4": "empty",
      "Bed 5": "empty",
      "Bed 6": "empty"
    },
    Emergency: {
      "Bed 1": "empty",
      "Bed 2": "empty"
    },
    Observation: {
      "Bed 1": "empty",
      "Bed 2": "occupied",
      "Bed 3": "empty"
    },
    Isolation: {
      "Bed 1": "empty",
      "Bed 2": "occupied",
      "Bed 3": "empty"
    }
  },
  alerts: [],
  auditLog: [],
  lastUpdated: null
};

let state = loadState();
let currentParsed = null;

const el = (id) => document.getElementById(id);

const els = {
  noteInput: el("noteInput"),
  parseNote: el("parseNote"),
  voiceButton: el("voiceButton"),
  settingsToggle: el("settingsToggle"),
  settingsPanel: el("settingsPanel"),
  apiKeyInput: el("apiKeyInput"),
  modelInput: el("modelInput"),
  saveApiKey: el("saveApiKey"),
  clearApiKey: el("clearApiKey"),
  resetDemo: el("resetDemo"),
  emptyReview: el("emptyReview"),
  reviewForm: el("reviewForm"),
  patientName: el("patientName"),
  symptoms: el("symptoms"),
  medicineUsed: el("medicineUsed"),
  quantityUsed: el("quantityUsed"),
  ward: el("ward"),
  bedId: el("bedId"),
  urgency: el("urgency"),
  urgencyBadge: el("urgencyBadge"),
  jsonPreview: el("jsonPreview"),
  cancelReview: el("cancelReview"),
  queueCount: el("queueCount"),
  queueList: el("queueList"),
  inventoryList: el("inventoryList"),
  bedMap: el("bedMap"),
  alertsList: el("alertsList"),
  auditLog: el("auditLog"),
  lastUpdated: el("lastUpdated"),
  toast: el("toast")
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? deepMerge(structuredClone(DEFAULT_STATE), saved) : structuredClone(DEFAULT_STATE);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { apiKey: "", model: "gemini-2.5-flash" };
  } catch {
    return { apiKey: "", model: "gemini-2.5-flash" };
  }
}

function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

function deepMerge(target, source) {
  Object.keys(source || {}).forEach((key) => {
    if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
      target[key] = deepMerge(target[key] || {}, source[key]);
    } else {
      target[key] = source[key];
    }
  });
  return target;
}

function normalizeMedicine(name) {
  const raw = (name || "").toLowerCase();
  if (raw.includes("paracetamol")) return "Paracetamol";
  if (raw.includes("ors")) return "ORS Sachets";
  if (raw.includes("bandage")) return "Bandages";
  if (raw.includes("amoxicillin")) return "Amoxicillin";
  if (raw.includes("cough")) return "Cough Syrup";
  return titleCase(name || "Unknown");
}

function titleCase(value) {
  return String(value || "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function parseNumberFromText(note, medicine) {
  const text = note.toLowerCase();
  const med = medicine.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const beforeMed = new RegExp(`(?:gave|given|dispensed|used|administered)?\\s*(\\d+)\\s*(?:tablets?|tabs?|units?|sachets?|bottles?)?\\s*${med}`);
  const afterMed = new RegExp(`${med}\\s*(?:x|×|-)\\s*(\\d+)`);
  const match = text.match(beforeMed) || text.match(afterMed) || text.match(/x\s*(\d+)/);
  return match ? Math.max(1, parseInt(match[1], 10)) : 1;
}

function fallbackParse(note) {
  const text = note.trim();
  const lower = text.toLowerCase();
  const patientMatch = text.match(/patient\s+([A-Za-z][A-Za-z.'-]*)/i) || text.match(/name\s+([A-Za-z][A-Za-z.'-]*)/i);
  const patientName = patientMatch ? titleCase(patientMatch[1]) : "Unknown Patient";

  const symptomKeywords = [
    "high fever", "fever", "cough", "cold", "vomiting", "weakness", "chest pain", "breathlessness",
    "severe bleeding", "bleeding", "dizziness", "headache", "stomach pain", "unconscious", "seizure"
  ];
  const symptoms = symptomKeywords.filter(keyword => lower.includes(keyword));
  const cleanedSymptoms = symptoms.filter((item, index) => !symptoms.some((other, otherIndex) => otherIndex !== index && other.includes(item)));

  const medKeywords = ["paracetamol", "ors", "bandage", "amoxicillin", "cough syrup"];
  const medHit = medKeywords.find(med => lower.includes(med));
  const medicine = normalizeMedicine(medHit || "Unknown");
  const quantity = medHit ? parseNumberFromText(text, medHit) : 0;

  const wardMatch = text.match(/(General Ward|Emergency|Observation|Isolation)/i);
  const ward = wardMatch ? titleCase(wardMatch[1]) : "General Ward";
  const bedMatch = text.match(/bed\s*(\d+)/i);
  const bedId = bedMatch ? `Bed ${bedMatch[1]}` : "Not assigned";

  const highFlags = ["chest pain", "breathlessness", "severe bleeding", "unconscious", "seizure"];
  const moderateFlags = ["high fever", "vomiting", "weakness", "dizziness"];
  const urgency = highFlags.some(flag => lower.includes(flag)) ? "high" :
    moderateFlags.some(flag => lower.includes(flag)) ? "moderate" : "low";

  return {
    patient_name: patientName,
    symptoms: cleanedSymptoms.length ? cleanedSymptoms : ["not specified"],
    medicine_used: medicine,
    quantity_used: quantity,
    ward,
    bed_id: bedId,
    urgency,
    requires_human_review: true,
    source: "fallback-parser"
  };
}

async function geminiParse(note) {
  const settings = loadSettings();
  if (!settings.apiKey) return null;

  const prompt = `You are a safe healthcare operations parser for a public clinic. Do not diagnose, prescribe, or recommend treatment. Extract only administrative/operational fields from the nurse note. Return STRICT JSON only with these keys: patient_name, symptoms, medicine_used, quantity_used, ward, bed_id, urgency, requires_human_review. urgency must be one of low, moderate, high. requires_human_review must be true. Nurse note: ${JSON.stringify(note)}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(settings.model || "gemini-2.5-flash")}:generateContent?key=${encodeURIComponent(settings.apiKey)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json" }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API failed: ${response.status} ${errorText.slice(0, 120)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const parsed = JSON.parse(text.replace(/^```json|```$/g, "").trim());
  return sanitizeParsed({ ...parsed, source: "gemini-api" });
}

function sanitizeParsed(parsed) {
  return {
    patient_name: titleCase(parsed.patient_name || "Unknown Patient"),
    symptoms: Array.isArray(parsed.symptoms)
      ? parsed.symptoms.map(String).filter(Boolean)
      : String(parsed.symptoms || "not specified").split(",").map(s => s.trim()).filter(Boolean),
    medicine_used: normalizeMedicine(parsed.medicine_used || "Unknown"),
    quantity_used: Number.isFinite(Number(parsed.quantity_used)) ? Math.max(0, Number(parsed.quantity_used)) : 0,
    ward: titleCase(parsed.ward || "General Ward"),
    bed_id: parsed.bed_id || "Not assigned",
    urgency: ["low", "moderate", "high"].includes(String(parsed.urgency).toLowerCase()) ? String(parsed.urgency).toLowerCase() : "moderate",
    requires_human_review: true,
    source: parsed.source || "parser"
  };
}

function showParsed(parsed) {
  currentParsed = sanitizeParsed(parsed);
  els.emptyReview.classList.add("hidden");
  els.reviewForm.classList.remove("hidden");
  els.patientName.value = currentParsed.patient_name;
  els.symptoms.value = currentParsed.symptoms.join(", ");
  els.medicineUsed.value = currentParsed.medicine_used;
  els.quantityUsed.value = currentParsed.quantity_used;
  els.ward.value = currentParsed.ward;
  els.bedId.value = currentParsed.bed_id;
  els.urgency.value = currentParsed.urgency;
  updateJsonPreview();
  els.reviewForm.scrollIntoView({ behavior: "smooth", block: "center" });
}

function getReviewedData() {
  return sanitizeParsed({
    patient_name: els.patientName.value,
    symptoms: els.symptoms.value.split(",").map(item => item.trim()).filter(Boolean),
    medicine_used: els.medicineUsed.value,
    quantity_used: Number(els.quantityUsed.value || 0),
    ward: els.ward.value,
    bed_id: els.bedId.value,
    urgency: els.urgency.value,
    requires_human_review: true,
    source: currentParsed?.source || "reviewed"
  });
}

function updateJsonPreview() {
  const data = getReviewedData();
  els.jsonPreview.textContent = JSON.stringify(data, null, 2);
  els.urgencyBadge.textContent = data.urgency.toUpperCase();
  els.urgencyBadge.classList.remove("low", "high");
  if (data.urgency === "low") els.urgencyBadge.classList.add("low");
  if (data.urgency === "high") els.urgencyBadge.classList.add("high");
}

function confirmSave(event) {
  event.preventDefault();
  const reviewed = getReviewedData();
  const rawNote = els.noteInput.value.trim();
  const timestamp = new Date().toISOString();

  state.queue.unshift({
    patient_name: reviewed.patient_name,
    ward: reviewed.ward,
    bed_id: reviewed.bed_id,
    urgency: reviewed.urgency,
    timestamp
  });

  const med = normalizeMedicine(reviewed.medicine_used);
  if (!state.inventory[med]) state.inventory[med] = { current: 20, max: 30, threshold: 5 };
  state.inventory[med].current = Math.max(0, state.inventory[med].current - reviewed.quantity_used);

  if (!state.beds[reviewed.ward]) state.beds[reviewed.ward] = {};
  if (reviewed.bed_id && reviewed.bed_id.toLowerCase() !== "not assigned") {
    state.beds[reviewed.ward][reviewed.bed_id] = "occupied";
  }

  const alerts = buildAlerts(reviewed);
  state.alerts = [...alerts, ...state.alerts].slice(0, 8);
  state.auditLog.unshift({ timestamp, rawNote, reviewedData: reviewed, originalParsed: currentParsed });
  state.lastUpdated = timestamp;

  saveState();
  clearReview();
  render();
  showToast("Saved after human confirmation. Dashboard updated live.");
}

function buildAlerts(reviewed) {
  const alerts = [];
  const med = normalizeMedicine(reviewed.medicine_used);
  const stock = state.inventory[med];
  if (stock && stock.current <= stock.threshold) {
    alerts.push({
      type: stock.current <= Math.ceil(stock.threshold / 2) ? "critical" : "warning",
      title: `${med} stock low`,
      message: `${stock.current} units left — reorder or transfer review suggested.`,
      timestamp: new Date().toISOString()
    });
  }
  if (reviewed.urgency === "high") {
    alerts.push({
      type: "critical",
      title: `High urgency language flagged`,
      message: `${reviewed.patient_name} requires staff attention. AI has not diagnosed or recommended treatment.`,
      timestamp: new Date().toISOString()
    });
  }
  if (reviewed.bed_id && reviewed.bed_id.toLowerCase() !== "not assigned") {
    alerts.push({
      type: "warning",
      title: `${reviewed.bed_id} status updated`,
      message: `${reviewed.ward} ${reviewed.bed_id} marked occupied after review.`,
      timestamp: new Date().toISOString()
    });
  }
  return alerts;
}

function clearReview() {
  currentParsed = null;
  els.reviewForm.reset();
  els.reviewForm.classList.add("hidden");
  els.emptyReview.classList.remove("hidden");
}

function render() {
  renderQueue();
  renderInventory();
  renderBeds();
  renderAlerts();
  renderAudit();
  els.lastUpdated.textContent = state.lastUpdated ? new Date(state.lastUpdated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "Not yet saved";
}

function renderQueue() {
  els.queueCount.textContent = state.queue.length;
  els.queueList.innerHTML = state.queue.slice(0, 4).map(item => `
    <li><strong>${escapeHtml(item.patient_name)}</strong> — ${escapeHtml(item.ward)} ${escapeHtml(item.bed_id)}<br><span class="mono">${escapeHtml(item.urgency)}</span></li>
  `).join("") || `<li>No patients recorded yet.</li>`;
}

function renderInventory() {
  els.inventoryList.innerHTML = Object.entries(state.inventory).map(([name, item]) => {
    const percent = Math.max(0, Math.min(100, (item.current / item.max) * 100));
    const cls = item.current <= Math.ceil(item.threshold / 2) ? "danger" : item.current <= item.threshold ? "warn" : "";
    return `
      <div class="inventory-item">
        <div class="inventory-top"><span>${escapeHtml(name)}</span><strong>${item.current} left</strong></div>
        <div class="bar"><span class="${cls}" style="width:${percent}%"></span></div>
      </div>
    `;
  }).join("");
}

function renderBeds() {
  els.bedMap.innerHTML = Object.entries(state.beds).map(([ward, beds]) => `
    <div class="ward-block">
      <div class="ward-title">${escapeHtml(ward).toUpperCase()}</div>
      <div class="bed-row">
        ${Object.entries(beds).map(([bed, status]) => `<div class="bed ${status === "occupied" ? "occupied" : ""}" title="${escapeHtml(ward)} ${escapeHtml(bed)}: ${escapeHtml(status)}">${escapeHtml(bed.replace("Bed ", "B"))}</div>`).join("")}
      </div>
    </div>
  `).join("");
}

function renderAlerts() {
  els.alertsList.innerHTML = state.alerts.length ? state.alerts.slice(0, 5).map(alert => `
    <div class="alert-item ${alert.type === "critical" ? "critical" : ""}">
      <strong>${escapeHtml(alert.title)}</strong>
      <p>${escapeHtml(alert.message)}</p>
    </div>
  `).join("") : `<p class="no-alerts">No alerts yet. Low stock and high-urgency language appear here after confirmation.</p>`;
}

function renderAudit() {
  els.auditLog.innerHTML = state.auditLog.length ? state.auditLog.slice(0, 6).map((entry, index) => `
    <details class="audit-entry" ${index === 0 ? "open" : ""}>
      <summary>${escapeHtml(entry.reviewedData.patient_name)} · ${new Date(entry.timestamp).toLocaleString()}</summary>
      <p><strong>Raw note:</strong> ${escapeHtml(entry.rawNote)}</p>
      <pre>${escapeHtml(JSON.stringify(entry.reviewedData, null, 2))}</pre>
    </details>
  `).join("") : `<div class="empty-state"><h4>No audit entries yet</h4><p>Confirmed notes will appear here.</p></div>`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[char]));
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast._timer);
  showToast._timer = window.setTimeout(() => els.toast.classList.remove("show"), 2800);
}

async function handleParse() {
  const note = els.noteInput.value.trim();
  if (!note) {
    showToast("Please type a nurse note first.");
    return;
  }
  els.parseNote.disabled = true;
  els.parseNote.textContent = "Parsing...";
  try {
    let parsed = null;
    const settings = loadSettings();
    if (settings.apiKey) {
      try {
        parsed = await geminiParse(note);
        showToast("Parsed using Gemini API. Please review before saving.");
      } catch (error) {
        console.warn(error);
        parsed = fallbackParse(note);
        showToast("Gemini failed, so fallback parser was used for demo safety.");
      }
    } else {
      parsed = fallbackParse(note);
      showToast("Parsed using built-in fallback. Add API key for Gemini demo.");
    }
    showParsed(parsed);
  } finally {
    els.parseNote.disabled = false;
    els.parseNote.textContent = "Parse note";
  }
}

function setupVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    els.voiceButton.disabled = true;
    els.voiceButton.textContent = "Voice not supported";
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    els.voiceButton.textContent = "Listening...";
    showToast("Speak the nurse note now.");
  };
  recognition.onresult = (event) => {
    els.noteInput.value = event.results[0][0].transcript;
    showToast("Voice captured. Review text, then parse.");
  };
  recognition.onerror = () => showToast("Voice capture failed. Please use text input.");
  recognition.onend = () => els.voiceButton.textContent = "🎙️ Start voice";

  els.voiceButton.addEventListener("click", () => recognition.start());
}

function init() {
  const settings = loadSettings();
  els.apiKeyInput.value = settings.apiKey || "";
  els.modelInput.value = settings.model || "gemini-2.5-flash";

  els.parseNote.addEventListener("click", handleParse);
  els.reviewForm.addEventListener("submit", confirmSave);
  els.cancelReview.addEventListener("click", clearReview);
  [els.patientName, els.symptoms, els.medicineUsed, els.quantityUsed, els.ward, els.bedId, els.urgency].forEach(input => input.addEventListener("input", updateJsonPreview));

  document.querySelectorAll("[data-sample]").forEach(button => {
    button.addEventListener("click", () => {
      els.noteInput.value = button.dataset.sample;
      showToast("Sample loaded. Click Parse note.");
    });
  });

  els.settingsToggle.addEventListener("click", () => els.settingsPanel.classList.toggle("hidden"));
  els.saveApiKey.addEventListener("click", () => {
    saveSettings({ apiKey: els.apiKeyInput.value.trim(), model: els.modelInput.value.trim() || "gemini-2.5-flash" });
    showToast("API settings saved locally in this browser only.");
  });
  els.clearApiKey.addEventListener("click", () => {
    saveSettings({ apiKey: "", model: "gemini-2.5-flash" });
    els.apiKeyInput.value = "";
    els.modelInput.value = "gemini-2.5-flash";
    showToast("API key cleared.");
  });
  els.resetDemo.addEventListener("click", () => {
    state = structuredClone(DEFAULT_STATE);
    saveState();
    clearReview();
    render();
    showToast("Demo data reset.");
  });

  setupVoice();
  render();
}

init();
