import {
  CASE_BRIEF,
  EVIDENCE_ITEMS,
  FACIAL_CUES,
  SUSPECTS,
  TOTAL_QUESTIONS,
  evaluateAccusation,
  generateOfflineResponse
} from "./caseData.js";
import { noirAudio } from "./audio.js";

const STORAGE_KEYS = {
  apiKey: "contradiction_3am_gemini_key",
  demoMode: "contradiction_3am_demo_mode",
  caseNotes: "contradiction_3am_case_notes",
  briefingSeen: "contradiction_3am_briefing_seen"
};

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

// ============================================================================
// APPLICATION STATE
// ============================================================================
const state = {
  activeSuspectId: "aris",
  mobileTab: "chat",
  questionsRemaining: TOTAL_QUESTIONS,
  armedEvidenceId: null,
  unlockedEvidenceIds: new Set(),
  justUnlockedId: null,
  isBusy: false,
  caseClosed: false,
  apiKey: "",
  demoMode: true,
  accusationSelection: {
    suspectId: null,
    evidenceId: null
  },
  suspects: {},
  activeTypingTimer: null
};

// ============================================================================
// DOM REFERENCES
// ============================================================================
const dom = {
  appShell: document.getElementById("appShell"),
  briefingOverlay: document.getElementById("briefingOverlay"),
  briefingSuspectsRow: document.getElementById("briefingSuspectsRow"),
  btnStartInterrogation: document.getElementById("btnStartInterrogation"),
  btnBriefingApi: document.getElementById("btnBriefingApi"),
  btnOpenBriefing: document.getElementById("btnOpenBriefing"),

  caseSummaryText: document.getElementById("caseSummaryText"),
  questionsMeter: document.getElementById("questionsMeter"),
  questionsRemaining: document.getElementById("questionsRemaining"),
  btnHumToggle: document.getElementById("btnHumToggle"),
  humLabel: document.getElementById("humLabel"),
  btnSfxToggle: document.getElementById("btnSfxToggle"),
  btnModeToggle: document.getElementById("btnModeToggle"),
  modeStatusDot: document.getElementById("modeStatusDot"),
  modeStatusText: document.getElementById("modeStatusText"),
  btnOpenApiModal: document.getElementById("btnOpenApiModal"),
  btnOpenAccusation: document.getElementById("btnOpenAccusation"),
  btnResetCase: document.getElementById("btnResetCase"),

  // Left panel
  suspectList: document.getElementById("suspectList"),
  leftFacialCue: document.getElementById("leftFacialCue"),
  leftStressValue: document.getElementById("leftStressValue"),
  leftStressTrack: document.getElementById("leftStressTrack"),
  leftStressFill: document.getElementById("leftStressFill"),
  leftCueDesc: document.getElementById("leftCueDesc"),
  bioBadgeId: document.getElementById("bioBadgeId"),
  bioSuspectName: document.getElementById("bioSuspectName"),
  bioSuspectMeta: document.getElementById("bioSuspectMeta"),
  bioSuspectAlibi: document.getElementById("bioSuspectAlibi"),

  // Center panel
  mobileSuspectStrip: document.getElementById("mobileSuspectStrip"),
  suspectPortrait: document.getElementById("suspectPortrait"),
  activeBadgeId: document.getElementById("activeBadgeId"),
  activeFacialCue: document.getElementById("activeFacialCue"),
  activeChannelTag: document.getElementById("activeChannelTag"),
  activeSuspectName: document.getElementById("activeSuspectName"),
  activeSuspectRole: document.getElementById("activeSuspectRole"),
  terminalSyncState: document.getElementById("terminalSyncState"),
  stageStressFill: document.getElementById("stageStressFill"),
  stageStressValue: document.getElementById("stageStressValue"),

  transcriptFeed: document.getElementById("transcriptFeed"),
  armedEvidenceBar: document.getElementById("armedEvidenceBar"),
  armedEvidenceTitle: document.getElementById("armedEvidenceTitle"),
  btnClearEvidence: document.getElementById("btnClearEvidence"),
  evidencePopover: document.getElementById("evidencePopover"),
  btnClosePopover: document.getElementById("btnClosePopover"),
  popoverEvidenceList: document.getElementById("popoverEvidenceList"),
  quickPrompts: document.getElementById("quickPrompts"),
  questionForm: document.getElementById("questionForm"),
  btnPresentEvidence: document.getElementById("btnPresentEvidence"),
  questionInput: document.getElementById("questionInput"),
  btnSendQuestion: document.getElementById("btnSendQuestion"),

  // Right panel
  evidenceCount: document.getElementById("evidenceCount"),
  evidenceList: document.getElementById("evidenceList"),
  caseNotesInput: document.getElementById("caseNotesInput"),
  btnClearNotes: document.getElementById("btnClearNotes"),

  // Mobile Bottom Nav
  mobileNavButtons: document.querySelectorAll(".mobile-nav-btn[data-tab-target]"),
  mobileEvidenceBadge: document.getElementById("mobileEvidenceBadge"),
  btnMobileAccuse: document.getElementById("btnMobileAccuse"),

  // Modals
  apiModal: document.getElementById("apiModal"),
  apiKeyInput: document.getElementById("apiKeyInput"),
  btnToggleKeyVis: document.getElementById("btnToggleKeyVis"),
  chkDemoMode: document.getElementById("chkDemoMode"),
  apiFeedback: document.getElementById("apiFeedback"),
  btnClearApiKey: document.getElementById("btnClearApiKey"),
  btnSaveApiConfig: document.getElementById("btnSaveApiConfig"),

  accusationModal: document.getElementById("accusationModal"),
  accusationSuspectGrid: document.getElementById("accusationSuspectGrid"),
  accusationEvidenceList: document.getElementById("accusationEvidenceList"),
  btnConfirmAccusation: document.getElementById("btnConfirmAccusation"),

  verdictModal: document.getElementById("verdictModal"),
  verdictHeader: document.getElementById("verdictHeader"),
  verdictKicker: document.getElementById("verdictKicker"),
  verdictTitle: document.getElementById("verdictTitle"),
  verdictRankStamp: document.getElementById("verdictRankStamp"),
  verdictExplanation: document.getElementById("verdictExplanation"),
  verdictMetaGrid: document.getElementById("verdictMetaGrid"),
  truthNarrativeList: document.getElementById("truthNarrativeList"),
  btnPlayAgain: document.getElementById("btnPlayAgain"),

  toastContainer: document.getElementById("toastContainer")
};

// ============================================================================
// INITIALIZATION & RESET
// ============================================================================
function loadApiSettings() {
  const savedKey = sessionStorage.getItem(STORAGE_KEYS.apiKey) || "";
  const savedDemo = sessionStorage.getItem(STORAGE_KEYS.demoMode);
  state.apiKey = savedKey;
  if (savedDemo !== null) {
    state.demoMode = savedDemo === "true";
  } else {
    state.demoMode = !savedKey;
  }

  const savedNotes = sessionStorage.getItem(STORAGE_KEYS.caseNotes) || "";
  dom.caseNotesInput.value = savedNotes;
}

function initGameState() {
  cancelTypingAnimation();
  state.activeSuspectId = "aris";
  state.questionsRemaining = TOTAL_QUESTIONS;
  state.armedEvidenceId = null;
  state.justUnlockedId = null;
  state.isBusy = false;
  state.caseClosed = false;
  state.accusationSelection = { suspectId: null, evidenceId: null };

  state.unlockedEvidenceIds = new Set(
    EVIDENCE_ITEMS.filter((e) => e.unlockedByDefault).map((e) => e.id)
  );

  state.suspects = {};
  for (const [id, suspect] of Object.entries(SUSPECTS)) {
    state.suspects[id] = {
      stress: suspect.initialStress,
      facialCue: "calm",
      evidencePresented: [],
      topicsHit: [],
      history: [
        {
          role: "model",
          text: suspect.openingStatement
        }
      ],
      transcript: [
        {
          type: "system",
          timestamp: "03:00:00",
          text: `AUDIO LOG STARTED — INTERROGATION ROOM ${id.toUpperCase()}`
        },
        {
          type: "suspect",
          timestamp: "03:00:04",
          speaker: suspect.name,
          text: suspect.openingStatement
        }
      ]
    };
  }
}

function init() {
  loadApiSettings();
  initGameState();
  dom.caseSummaryText.textContent = CASE_BRIEF.summary;
  renderBriefingSuspects();

  if (sessionStorage.getItem(STORAGE_KEYS.briefingSeen) === "true") {
    dom.briefingOverlay.classList.add("hidden");
  }

  bindEvents();
  renderAll();
}

// ============================================================================
// EVENT BINDINGS
// ============================================================================
function bindEvents() {
  // Briefing Overlay controls
  dom.btnStartInterrogation.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    sessionStorage.setItem(STORAGE_KEYS.briefingSeen, "true");
    dom.briefingOverlay.classList.add("hidden");
    setMobileTab("chat");
  });

  dom.btnBriefingApi.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    openApiModal();
  });

  dom.btnOpenBriefing.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    dom.briefingOverlay.classList.remove("hidden");
  });

  // Mobile Bottom Nav
  dom.mobileNavButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      noirAudio.playKeyClick(false);
      setMobileTab(btn.dataset.tabTarget);
    });
  });

  dom.btnMobileAccuse.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    openAccusationModal();
  });

  // Web Audio Synth controls
  dom.btnHumToggle.addEventListener("click", () => {
    const enabled = noirAudio.toggleRoomHum();
    dom.btnHumToggle.classList.toggle("active", enabled);
    dom.btnHumToggle.setAttribute("aria-pressed", String(enabled));
    dom.humLabel.textContent = enabled ? "HUM: ON" : "HUM: OFF";
    noirAudio.playKeyClick(false);
  });

  dom.btnSfxToggle.addEventListener("click", () => {
    const muted = noirAudio.toggleSfxMute();
    dom.btnSfxToggle.setAttribute("aria-pressed", String(muted));
    dom.btnSfxToggle.textContent = muted ? "SFX: MUTED" : "SFX: ON";
    if (!muted) noirAudio.playKeyClick(false);
  });

  // Soft key click when typing
  dom.questionInput.addEventListener("keydown", (e) => {
    if (e.key.length === 1 || e.key === "Backspace") {
      noirAudio.playKeyClick(true);
    }
  });
  dom.caseNotesInput.addEventListener("keydown", (e) => {
    if (e.key.length === 1 || e.key === "Backspace") {
      noirAudio.playKeyClick(true);
    }
  });

  // Persist Case Notes scratchpad
  dom.caseNotesInput.addEventListener("input", () => {
    sessionStorage.setItem(STORAGE_KEYS.caseNotes, dom.caseNotesInput.value);
  });
  dom.btnClearNotes.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    dom.caseNotesInput.value = "";
    sessionStorage.removeItem(STORAGE_KEYS.caseNotes);
    showToast("Case notes cleared.", "amber");
  });

  // Mode toggle & API modal
  dom.btnModeToggle.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    if (state.demoMode && !state.apiKey) {
      openApiModal("Paste a Gemini API key to enable live AI interrogations.");
      return;
    }
    state.demoMode = !state.demoMode;
    sessionStorage.setItem(STORAGE_KEYS.demoMode, String(state.demoMode));
    renderApiStatus();
    showToast(
      state.demoMode
        ? "Switched to Demo / Offline Fallback Mode."
        : "Switched to Live Gemini 2.5 Flash Mode.",
      "amber"
    );
  });

  dom.btnOpenApiModal.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    openApiModal();
  });

  dom.btnToggleKeyVis.addEventListener("click", () => {
    const isPassword = dom.apiKeyInput.type === "password";
    dom.apiKeyInput.type = isPassword ? "text" : "password";
    dom.btnToggleKeyVis.textContent = isPassword ? "HIDE" : "SHOW";
  });

  dom.btnClearApiKey.addEventListener("click", () => {
    dom.apiKeyInput.value = "";
    state.apiKey = "";
    state.demoMode = true;
    sessionStorage.removeItem(STORAGE_KEYS.apiKey);
    sessionStorage.setItem(STORAGE_KEYS.demoMode, "true");
    dom.chkDemoMode.checked = true;
    renderApiStatus();
    showApiFeedback("API key cleared from sessionStorage. Demo Mode active.");
  });

  dom.btnSaveApiConfig.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    const rawKey = dom.apiKeyInput.value.trim();
    const wantsDemo = dom.chkDemoMode.checked;

    if (!wantsDemo && !rawKey) {
      showApiFeedback("Please enter a Gemini API key or enable Demo Mode.");
      return;
    }

    if (rawKey) {
      state.apiKey = rawKey;
      sessionStorage.setItem(STORAGE_KEYS.apiKey, rawKey);
    } else {
      state.apiKey = "";
      sessionStorage.removeItem(STORAGE_KEYS.apiKey);
    }

    state.demoMode = wantsDemo;
    sessionStorage.setItem(STORAGE_KEYS.demoMode, String(wantsDemo));
    renderApiStatus();
    closeModal("apiModal");
    showToast(
      state.demoMode
        ? "Saved settings — Demo Mode active."
        : "Gemini 2.5 Flash live interrogation armed.",
      "emerald"
    );
  });

  // Reset case
  dom.btnResetCase.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    resetCase();
  });
  dom.btnPlayAgain.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    closeModal("verdictModal");
    resetCase();
  });

  // Present evidence popover & clear attached pill
  dom.btnPresentEvidence.addEventListener("click", () => {
    if (state.caseClosed) return;
    noirAudio.playKeyClick(false);
    const isHidden = dom.evidencePopover.classList.contains("hidden");
    if (isHidden) {
      renderEvidencePopover();
      dom.evidencePopover.classList.remove("hidden");
      dom.btnPresentEvidence.classList.add("active");
    } else {
      hideEvidencePopover();
    }
  });

  dom.btnClosePopover.addEventListener("click", hideEvidencePopover);
  dom.btnClearEvidence.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    state.armedEvidenceId = null;
    renderArmedEvidence();
    renderEvidenceLocker();
  });

  // Submit interrogation question
  dom.questionForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    await handleSendQuestion();
  });

  // Accusation flow
  dom.btnOpenAccusation.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    openAccusationModal();
  });
  dom.btnConfirmAccusation.addEventListener("click", () => {
    noirAudio.playKeyClick(false);
    submitFinalAccusation();
  });

  // Modal close buttons & backdrop clicks
  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) {
        backdrop.classList.add("hidden");
      }
    });
  });

  // Close popover when clicking outside input deck
  document.addEventListener("click", (e) => {
    if (
      !dom.evidencePopover.classList.contains("hidden") &&
      !dom.evidencePopover.contains(e.target) &&
      !dom.btnPresentEvidence.contains(e.target)
    ) {
      hideEvidencePopover();
    }
  });
}

function setMobileTab(tabName) {
  state.mobileTab = tabName;
  dom.appShell.dataset.mobileTab = tabName;
  dom.mobileNavButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tabTarget === tabName);
  });
  if (tabName === "chat") {
    dom.transcriptFeed.scrollTop = dom.transcriptFeed.scrollHeight;
  }
}

function resetCase() {
  initGameState();
  hideEvidencePopover();
  setMobileTab("chat");
  renderAll();
  showToast("Case reset. Tape rolling at 03:00 AM.", "amber");
}

// ============================================================================
// CORE INTERROGATION TURN
// ============================================================================
async function handleSendQuestion() {
  if (state.isBusy || state.caseClosed) return;

  if (state.questionsRemaining <= 0) {
    showToast("No questions remaining! Make your final accusation.", "crimson");
    openAccusationModal();
    return;
  }

  const rawText = dom.questionInput.value.trim();
  const evidenceItem = state.armedEvidenceId
    ? EVIDENCE_ITEMS.find((e) => e.id === state.armedEvidenceId)
    : null;

  if (!rawText && !evidenceItem) {
    dom.questionInput.focus();
    return;
  }

  cancelTypingAnimation();
  noirAudio.playKeyClick(false);

  const questionText =
    rawText || `Explain what you know about this: ${evidenceItem.title}.`;

  const suspectId = state.activeSuspectId;
  const suspect = SUSPECTS[suspectId];
  const suspectState = state.suspects[suspectId];

  hideEvidencePopover();
  dom.questionInput.value = "";

  // Append Detective message immediately
  suspectState.transcript.push({
    type: "detective",
    timestamp: formatClockOffset(),
    speaker: "DETECTIVE",
    text: questionText,
    evidenceTitle: evidenceItem ? evidenceItem.title : null
  });

  // Clear armed evidence after attaching
  const presentedEvidenceId = evidenceItem ? evidenceItem.id : null;
  if (presentedEvidenceId && !suspectState.evidencePresented.includes(presentedEvidenceId)) {
    suspectState.evidencePresented.push(presentedEvidenceId);
  }
  state.armedEvidenceId = null;

  state.isBusy = true;
  renderAll();
  renderTypingIndicator(suspect.name);

  let aiResult = null;
  let apiFailed = false;

  try {
    if (state.demoMode || !state.apiKey) {
      await delay(360);
      aiResult = generateOfflineResponse({
        suspectId,
        question: questionText,
        evidenceId: presentedEvidenceId,
        suspectState
      });
    } else {
      aiResult = await callGeminiAPI({
        suspect,
        suspectState,
        questionText,
        evidenceItem
      });
    }
  } catch (err) {
    apiFailed = true;
    suspectState.transcript.push({
      type: "system",
      variant: "error",
      timestamp: formatClockOffset(),
      text: `GEMINI API ERROR: ${err.message}. No question was deducted—verify your API key or switch to Demo Mode.`
    });
    showToast("Gemini request failed. Question refunded.", "crimson");
  } finally {
    state.isBusy = false;
  }

  let newReplyIndex = null;

  if (!apiFailed && aiResult) {
    state.questionsRemaining = Math.max(0, state.questionsRemaining - 1);

    const clampedDelta = clamp(Math.round(Number(aiResult.stressDelta) || 0), -15, 30);
    suspectState.stress = clamp(suspectState.stress + clampedDelta, 0, 100);

    if (clampedDelta >= 20) {
      noirAudio.playTensionSting();
    }

    const cue = FACIAL_CUES[aiResult.facialCue] ? aiResult.facialCue : "nervous";
    suspectState.facialCue = cue;

    const cleanDialogue = (aiResult.dialogue || "...").trim();

    const userPromptForHistory = evidenceItem
      ? `[Presented Evidence: ${evidenceItem.title} — ${evidenceItem.summary}] ${questionText}`
      : questionText;
    suspectState.history.push({ role: "user", text: userPromptForHistory });
    suspectState.history.push({ role: "model", text: cleanDialogue });

    suspectState.transcript.push({
      type: "suspect",
      timestamp: formatClockOffset(),
      speaker: suspect.name,
      text: cleanDialogue
    });
    newReplyIndex = suspectState.transcript.length - 1;

    const unlockedId = detectUnlockedEvidence(suspectId, cleanDialogue, aiResult.unlockedEvidenceId);
    if (unlockedId && !state.unlockedEvidenceIds.has(unlockedId)) {
      state.unlockedEvidenceIds.add(unlockedId);
      state.justUnlockedId = unlockedId;
      const unlockedItem = EVIDENCE_ITEMS.find((e) => e.id === unlockedId);
      suspectState.transcript.push({
        type: "system",
        variant: "unlock",
        timestamp: formatClockOffset(),
        text: `NEW EVIDENCE UNLOCKED: ${unlockedItem.title} — ${unlockedItem.summary}`
      });
      noirAudio.playUnlockPing();
      showToast(`Evidence Unlocked: ${unlockedItem.title}`, "emerald");
    }

    if (state.questionsRemaining === 0) {
      suspectState.transcript.push({
        type: "system",
        variant: "warn",
        timestamp: formatClockOffset(),
        text: "0 QUESTIONS REMAINING — INTERROGATION WINDOW CLOSED. MAKE YOUR FINAL ACCUSATION."
      });
      showToast("Questions exhausted! Time to make your final accusation.", "crimson");
    }
  }

  renderAll(newReplyIndex);
  if (window.innerWidth > 940) {
    dom.questionInput.focus();
  }
}

async function callGeminiAPI({ suspect, suspectState, questionText, evidenceItem }) {
  const contents = [];

  for (const turn of suspectState.history) {
    contents.push({
      role: turn.role,
      parts: [{ text: turn.text }]
    });
  }

  const currentUserMessage = evidenceItem
    ? `DETECTIVE QUESTION: "${questionText}"\nCONFRONTED WITH EVIDENCE: ${evidenceItem.title} — ${evidenceItem.summary} (${evidenceItem.detail})`
    : `DETECTIVE QUESTION: "${questionText}"`;

  contents.push({
    role: "user",
    parts: [{ text: currentUserMessage }]
  });

  const payload = {
    systemInstruction: {
      parts: [{ text: suspect.systemPrompt }]
    },
    contents,
    generationConfig: {
      temperature: 0.75,
      maxOutputTokens: 360,
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          dialogue: {
            type: "STRING",
            description: "In-character gritty noir response, max 3 sentences."
          },
          stressDelta: {
            type: "INTEGER",
            description: "Change in suspect stress from -10 to +25."
          },
          facialCue: {
            type: "STRING",
            enum: ["calm", "nervous", "defensive", "sweating", "angry"]
          },
          unlockedEvidenceId: {
            type: "STRING",
            nullable: true
          }
        },
        required: ["dialogue", "stressDelta", "facialCue", "unlockedEvidenceId"]
      }
    }
  };

  const response = await fetch(
    `${GEMINI_ENDPOINT}?key=${encodeURIComponent(state.apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }
  );

  if (!response.ok) {
    let errDetail = `HTTP ${response.status}`;
    try {
      const errJson = await response.json();
      if (errJson?.error?.message) {
        errDetail = errJson.error.message;
      }
    } catch {
      // ignore JSON error parse failure
    }
    throw new Error(errDetail);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error("Empty response from Gemini API");
  }

  return parseStructuredResponse(rawText);
}

function parseStructuredResponse(rawText) {
  const cleaned = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  return {
    dialogue: typeof parsed.dialogue === "string" ? parsed.dialogue : "...",
    stressDelta: Number.isFinite(Number(parsed.stressDelta)) ? Number(parsed.stressDelta) : 5,
    facialCue: FACIAL_CUES[parsed.facialCue] ? parsed.facialCue : "nervous",
    unlockedEvidenceId: parsed.unlockedEvidenceId || null
  };
}

function detectUnlockedEvidence(suspectId, dialogue, aiUnlockedId) {
  const validUnlockable = EVIDENCE_ITEMS.filter((e) => !e.unlockedByDefault);

  const lower = dialogue.toLowerCase();
  for (const item of validUnlockable) {
    if (item.unlockRule && item.unlockRule.suspectId === suspectId) {
      const hit = item.unlockRule.keywords.some((kw) =>
        new RegExp(`\\b${kw}`, "i").test(lower)
      );
      if (hit) return item.id;
    }
  }

  if (aiUnlockedId) {
    const match = validUnlockable.find(
      (item) => item.id === aiUnlockedId && item.unlockRule?.suspectId === suspectId
    );
    if (match) return match.id;
  }

  return null;
}

// ============================================================================
// TERMINAL TYPING ANIMATION
// ============================================================================
function cancelTypingAnimation() {
  if (state.activeTypingTimer) {
    clearTimeout(state.activeTypingTimer);
    state.activeTypingTimer = null;
  }
}

function startTypingAnimation(textNode, fullText) {
  cancelTypingAnimation();
  const cursor = document.createElement("span");
  cursor.className = "typing-cursor";

  textNode.textContent = "";
  textNode.appendChild(cursor);

  let idx = 0;
  const stepChars = fullText.length > 160 ? 3 : 2;
  const stepDelay = 18;

  const tick = () => {
    idx = Math.min(fullText.length, idx + stepChars);
    textNode.textContent = fullText.slice(0, idx);
    if (idx < fullText.length) {
      textNode.appendChild(cursor);
      noirAudio.playKeyClick(true);
      dom.transcriptFeed.scrollTop = dom.transcriptFeed.scrollHeight;
      state.activeTypingTimer = setTimeout(tick, stepDelay);
    } else {
      state.activeTypingTimer = null;
      dom.transcriptFeed.scrollTop = dom.transcriptFeed.scrollHeight;
    }
  };

  state.activeTypingTimer = setTimeout(tick, stepDelay);
}

// ============================================================================
// RENDERING
// ============================================================================
function renderBriefingSuspects() {
  dom.briefingSuspectsRow.innerHTML = "";
  for (const id of ["aris", "maya", "rohan"]) {
    const s = SUSPECTS[id];
    const tile = document.createElement("div");
    tile.className = "briefing-suspect-tile";
    tile.innerHTML = `
      <img class="briefing-suspect-photo" src="${s.portraitUrl}" alt="${escapeHtml(s.name)}" />
      <div class="briefing-suspect-info">
        <strong>${escapeHtml(s.name)}</strong>
        <span>${escapeHtml(s.role)}</span>
      </div>
    `;
    dom.briefingSuspectsRow.appendChild(tile);
  }
}

function renderAll(animateEntryIndex = null) {
  renderTopBar();
  renderApiStatus();
  renderSuspectRoster();
  renderMobileSuspectStrip();
  renderLeftSuspectDossier();
  renderActiveSuspectStage();
  renderTranscript(animateEntryIndex);
  renderArmedEvidence();
  renderQuickPrompts();
  renderEvidenceLocker();
  updateInputAvailability();
}

function renderTopBar() {
  dom.questionsRemaining.textContent = String(state.questionsRemaining);
  dom.questionsMeter.classList.remove("warn", "critical");
  if (state.questionsRemaining <= 2) {
    dom.questionsMeter.classList.add("critical");
  } else if (state.questionsRemaining <= 5) {
    dom.questionsMeter.classList.add("warn");
  }

  const urgent = state.questionsRemaining === 0 && !state.caseClosed;
  dom.btnOpenAccusation.classList.toggle("urgent", urgent);
  dom.btnMobileAccuse.classList.toggle("urgent", urgent);
}

function renderApiStatus() {
  const isLive = !state.demoMode && Boolean(state.apiKey);
  dom.modeStatusDot.classList.toggle("live", isLive);
  dom.modeStatusText.textContent = isLive ? "GEMINI LIVE" : "DEMO";
}

function renderSuspectRoster() {
  dom.suspectList.innerHTML = "";

  const order = ["aris", "maya", "rohan"];
  for (let i = 0; i < order.length; i++) {
    const suspect = SUSPECTS[order[i]];
    const sState = state.suspects[suspect.id];
    const isActive = suspect.id === state.activeSuspectId;
    const cueMeta = FACIAL_CUES[sState.facialCue] || FACIAL_CUES.calm;
    const stressColor = getStressColor(sState.stress);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `suspect-tab${isActive ? " active" : ""}`;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(isActive));

    btn.innerHTML = `
      <div class="suspect-card-top">
        <div class="mini-avatar cue-border-${sState.facialCue}">
          <img class="suspect-photo" src="${suspect.portraitUrl}" alt="${escapeHtml(suspect.name)}" />
          <div class="portrait-fx"></div>
        </div>
        <div class="suspect-card-meta">
          <div class="suspect-card-name-row">
            <span class="suspect-card-name">${escapeHtml(suspect.name)}</span>
            <span class="facial-cue-pill ${cueMeta.colorClass}">${cueMeta.label}</span>
          </div>
          <div class="suspect-card-role">${escapeHtml(suspect.role)}</div>
        </div>
      </div>
      <div class="mini-stress-row">
        <span>STRESS: ${sState.stress}%</span>
        <span>ROOM 0${i + 1}</span>
      </div>
      <div class="mini-stress-track">
        <div class="mini-stress-fill" style="width:${sState.stress}%; background:${stressColor};"></div>
      </div>
    `;

    btn.addEventListener("click", () => {
      switchActiveSuspect(suspect.id);
      if (window.innerWidth <= 940) {
        setMobileTab("chat");
      }
    });

    dom.suspectList.appendChild(btn);
  }
}

function renderMobileSuspectStrip() {
  dom.mobileSuspectStrip.innerHTML = "";
  for (const id of ["aris", "maya", "rohan"]) {
    const suspect = SUSPECTS[id];
    const sState = state.suspects[id];
    const isActive = id === state.activeSuspectId;

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = `mobile-suspect-pill${isActive ? " active" : ""}`;
    pill.innerHTML = `
      <img class="mobile-pill-avatar cue-border-${sState.facialCue}" src="${suspect.portraitUrl}" alt="${escapeHtml(suspect.shortName)}" />
      <span>${escapeHtml(suspect.shortName)} • ${sState.stress}%</span>
    `;
    pill.addEventListener("click", () => switchActiveSuspect(id));
    dom.mobileSuspectStrip.appendChild(pill);
  }
}

function switchActiveSuspect(suspectId) {
  if (state.isBusy || state.activeSuspectId === suspectId) return;
  cancelTypingAnimation();
  noirAudio.playKeyClick(false);
  state.activeSuspectId = suspectId;
  hideEvidencePopover();
  renderAll();
}

function renderLeftSuspectDossier() {
  const suspect = SUSPECTS[state.activeSuspectId];
  const sState = state.suspects[suspect.id];
  const cueMeta = FACIAL_CUES[sState.facialCue] || FACIAL_CUES.calm;
  const stressColor = getStressColor(sState.stress);

  dom.leftFacialCue.textContent = cueMeta.label;
  dom.leftFacialCue.className = `facial-cue-pill ${cueMeta.colorClass}`;
  dom.leftStressValue.textContent = `${sState.stress}%`;
  dom.leftStressValue.style.color = stressColor;
  dom.leftStressFill.style.width = `${sState.stress}%`;
  dom.leftStressFill.style.backgroundColor = stressColor;
  dom.leftStressTrack.setAttribute("aria-valuenow", String(sState.stress));
  dom.leftCueDesc.textContent = cueMeta.description;

  dom.bioBadgeId.textContent = suspect.badgeId;
  dom.bioSuspectName.textContent = suspect.name;
  dom.bioSuspectMeta.textContent = `${suspect.role} • Age ${suspect.age}`;
  dom.bioSuspectAlibi.textContent = suspect.publicAlibi;
}

function renderActiveSuspectStage() {
  const suspect = SUSPECTS[state.activeSuspectId];
  const sState = state.suspects[suspect.id];
  const cueMeta = FACIAL_CUES[sState.facialCue] || FACIAL_CUES.calm;
  const stressColor = getStressColor(sState.stress);
  const channelNum = suspect.id === "aris" ? "01" : suspect.id === "maya" ? "02" : "03";

  dom.suspectPortrait.className = `portrait-frame cue-border-${sState.facialCue} cue-${sState.facialCue}`;
  dom.suspectPortrait.innerHTML = `
    <img class="suspect-photo" src="${suspect.portraitUrl}" alt="${escapeHtml(suspect.name)}" />
    <div class="portrait-fx"></div>
  `;

  dom.activeBadgeId.textContent = suspect.badgeId;
  dom.activeFacialCue.textContent = cueMeta.label;
  dom.activeFacialCue.className = `facial-cue-pill ${cueMeta.colorClass}`;
  dom.activeChannelTag.textContent = `CH-${channelNum}`;
  dom.activeSuspectName.textContent = suspect.name;
  dom.activeSuspectRole.textContent = `${suspect.role} • Stress ${sState.stress}%`;

  dom.stageStressFill.style.width = `${sState.stress}%`;
  dom.stageStressFill.style.backgroundColor = stressColor;
  dom.stageStressValue.textContent = `${sState.stress}%`;
  dom.stageStressValue.style.color = stressColor;

  dom.terminalSyncState.classList.toggle("busy", state.isBusy);
  dom.terminalSyncState.lastElementChild.textContent = state.isBusy ? "RECEIVING..." : "READY";
}

function renderTranscript(animateEntryIndex = null) {
  const sState = state.suspects[state.activeSuspectId];
  dom.transcriptFeed.innerHTML = "";

  sState.transcript.forEach((entry, index) => {
    const wrapper = document.createElement("div");
    wrapper.className = `msg-entry ${entry.type}`;

    if (entry.type === "system") {
      const box = document.createElement("div");
      box.className = `system-alert-box ${entry.variant || ""}`;
      box.textContent = `[${entry.timestamp}] ${entry.text}`;
      wrapper.appendChild(box);
    } else {
      const meta = document.createElement("div");
      meta.className = "msg-meta";
      meta.innerHTML = `<span class="msg-speaker">${escapeHtml(entry.speaker)}</span><span>${entry.timestamp}</span>`;
      wrapper.appendChild(meta);

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";

      if (entry.evidenceTitle) {
        const chip = document.createElement("div");
        chip.className = "msg-evidence-chip";
        chip.textContent = `ATTACHED EVIDENCE: ${entry.evidenceTitle.toUpperCase()}`;
        bubble.appendChild(chip);
      }

      const textNode = document.createElement("div");
      if (animateEntryIndex === index && entry.type === "suspect") {
        bubble.appendChild(textNode);
        wrapper.appendChild(bubble);
        dom.transcriptFeed.appendChild(wrapper);
        startTypingAnimation(textNode, entry.text);
        return;
      }

      textNode.textContent = entry.text;
      bubble.appendChild(textNode);
      wrapper.appendChild(bubble);
    }

    dom.transcriptFeed.appendChild(wrapper);
  });

  dom.transcriptFeed.scrollTop = dom.transcriptFeed.scrollHeight;
}

function renderTypingIndicator(suspectName) {
  const wrapper = document.createElement("div");
  wrapper.className = "msg-entry suspect";
  wrapper.id = "typingIndicatorNode";
  wrapper.innerHTML = `
    <div class="msg-meta"><span class="msg-speaker">${escapeHtml(suspectName)}</span><span>THINKING</span></div>
    <div class="msg-bubble typing-indicator">
      <span>Observing micro-expressions</span>
      <span class="typing-dots"><span></span><span></span><span></span></span>
    </div>
  `;
  dom.transcriptFeed.appendChild(wrapper);
  dom.transcriptFeed.scrollTop = dom.transcriptFeed.scrollHeight;
}

function renderArmedEvidence() {
  if (!state.armedEvidenceId) {
    dom.armedEvidenceBar.classList.add("hidden");
    dom.btnPresentEvidence.classList.remove("active");
    return;
  }
  const item = EVIDENCE_ITEMS.find((e) => e.id === state.armedEvidenceId);
  if (!item) return;

  dom.armedEvidenceTitle.textContent = item.title;
  dom.armedEvidenceBar.classList.remove("hidden");
}

function renderEvidencePopover() {
  dom.popoverEvidenceList.innerHTML = "";
  for (const item of EVIDENCE_ITEMS) {
    if (!state.unlockedEvidenceIds.has(item.id)) continue;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `popover-item${state.armedEvidenceId === item.id ? " selected" : ""}`;
    btn.innerHTML = `
      <div class="popover-item-title">${escapeHtml(item.title)}</div>
      <div class="popover-item-desc">${escapeHtml(item.summary)}</div>
    `;
    btn.addEventListener("click", () => {
      noirAudio.playKeyClick(false);
      state.armedEvidenceId = state.armedEvidenceId === item.id ? null : item.id;
      hideEvidencePopover();
      renderArmedEvidence();
      renderEvidenceLocker();
      dom.questionInput.focus();
    });
    dom.popoverEvidenceList.appendChild(btn);
  }
}

function hideEvidencePopover() {
  dom.evidencePopover.classList.add("hidden");
  if (!state.armedEvidenceId) {
    dom.btnPresentEvidence.classList.remove("active");
  }
}

function renderQuickPrompts() {
  const suspect = SUSPECTS[state.activeSuspectId];
  dom.quickPrompts.innerHTML = "";

  for (const prompt of suspect.quickPrompts) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "prompt-chip";
    chip.textContent = prompt;
    chip.disabled = state.isBusy || state.caseClosed || state.questionsRemaining <= 0;
    chip.addEventListener("click", () => {
      noirAudio.playKeyClick(false);
      dom.questionInput.value = prompt;
      dom.questionInput.focus();
    });
    dom.quickPrompts.appendChild(chip);
  }
}

function renderEvidenceLocker() {
  const unlockedCount = state.unlockedEvidenceIds.size;
  dom.evidenceCount.textContent = `${unlockedCount} / ${EVIDENCE_ITEMS.length} UNLOCKED`;
  dom.mobileEvidenceBadge.textContent = `${unlockedCount}/${EVIDENCE_ITEMS.length}`;
  dom.evidenceList.innerHTML = "";

  const canAttach = !state.caseClosed && state.questionsRemaining > 0;

  for (const item of EVIDENCE_ITEMS) {
    const isUnlocked = state.unlockedEvidenceIds.has(item.id);
    const isArmed = state.armedEvidenceId === item.id;
    const isJustUnlocked = state.justUnlockedId === item.id;

    const card = document.createElement("article");
    card.className = `evidence-card${isUnlocked ? " clickable" : " locked"}${isArmed ? " armed" : ""}${
      isJustUnlocked ? " just-unlocked" : ""
    }`;

    if (isUnlocked) {
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", canAttach ? "0" : "-1");
      card.setAttribute("aria-pressed", String(isArmed));

      card.innerHTML = `
        <div class="evidence-top-row">
          <span class="evidence-tag">${escapeHtml(item.tag)}</span>
          <span class="evidence-attach-pill">${isArmed ? "ATTACHED ×" : "TAP TO ATTACH"}</span>
        </div>
        <h3 class="evidence-title">${escapeHtml(item.title)}</h3>
        <p class="evidence-summary">${escapeHtml(item.summary)}</p>
        <p class="evidence-detail">${escapeHtml(item.detail)}</p>
      `;

      const toggleAttach = () => {
        if (!canAttach) return;
        noirAudio.playKeyClick(false);
        const nowArmed = !isArmed;
        state.armedEvidenceId = nowArmed ? item.id : null;
        renderArmedEvidence();
        renderEvidenceLocker();
        if (nowArmed && window.innerWidth <= 940) {
          showToast(`Attached: ${item.title}`, "amber");
          setMobileTab("chat");
        }
        if (window.innerWidth > 940) {
          dom.questionInput.focus();
        }
      };

      card.addEventListener("click", toggleAttach);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleAttach();
        }
      });
    } else {
      card.innerHTML = `
        <div class="evidence-tag">CLASSIFIED // LOCKED</div>
        <h3 class="evidence-title">[ REDACTED EXHIBIT ]</h3>
        <p class="locked-redacted">HINT: ${escapeHtml(item.unlockHint || "Uncover during interrogation.")}</p>
      `;
    }

    dom.evidenceList.appendChild(card);
  }

  state.justUnlockedId = null;
}

function updateInputAvailability() {
  const lockedOut = state.isBusy || state.caseClosed || state.questionsRemaining <= 0;
  dom.questionInput.disabled = lockedOut;
  dom.btnSendQuestion.disabled = lockedOut;
  dom.btnPresentEvidence.disabled = lockedOut;

  if (state.caseClosed) {
    dom.questionInput.placeholder = "Case closed. Reset for new case.";
  } else if (state.questionsRemaining <= 0) {
    dom.questionInput.placeholder = "0 questions left — tap ACCUSE.";
  } else if (state.isBusy) {
    dom.questionInput.placeholder = "Awaiting suspect response...";
  } else {
    dom.questionInput.placeholder = "Ask suspect...";
  }
}

// ============================================================================
// MODALS: API CONFIG, ACCUSATION, VERDICT
// ============================================================================
function openApiModal(noticeMessage = "") {
  dom.apiKeyInput.value = state.apiKey;
  dom.chkDemoMode.checked = state.demoMode;
  if (noticeMessage) {
    showApiFeedback(noticeMessage);
  } else {
    dom.apiFeedback.classList.add("hidden");
  }
  dom.apiModal.classList.remove("hidden");
}

function showApiFeedback(msg) {
  dom.apiFeedback.textContent = msg;
  dom.apiFeedback.classList.remove("hidden");
}

function openAccusationModal() {
  state.accusationSelection = { suspectId: null, evidenceId: null };
  dom.btnConfirmAccusation.disabled = true;

  dom.accusationSuspectGrid.innerHTML = "";
  for (const suspect of Object.values(SUSPECTS)) {
    const sState = state.suspects[suspect.id];
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "accuse-choice";
    btn.innerHTML = `
      <img class="accuse-choice-photo" src="${suspect.portraitUrl}" alt="${escapeHtml(suspect.name)}" />
      <div>
        <div style="font-weight:800; font-size:12px;">${escapeHtml(suspect.name)}</div>
        <div style="font-size:10px; color:var(--text-secondary);">${escapeHtml(suspect.role)}</div>
        <div style="font-size:10px; color:var(--amber); margin-top:3px;">STRESS: ${sState.stress}%</div>
      </div>
    `;
    btn.addEventListener("click", () => {
      noirAudio.playKeyClick(false);
      state.accusationSelection.suspectId = suspect.id;
      dom.accusationSuspectGrid
        .querySelectorAll(".accuse-choice")
        .forEach((el) => el.classList.remove("selected"));
      btn.classList.add("selected");
      validateAccusationSelection();
    });
    dom.accusationSuspectGrid.appendChild(btn);
  }

  dom.accusationEvidenceList.innerHTML = "";
  for (const item of EVIDENCE_ITEMS) {
    if (!state.unlockedEvidenceIds.has(item.id)) continue;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "accuse-ev-choice";
    btn.innerHTML = `
      <div style="font-weight:700; color:var(--amber);">${escapeHtml(item.title)}</div>
      <div style="font-size:11px; color:var(--text-secondary); margin-top:2px;">${escapeHtml(item.summary)}</div>
    `;
    btn.addEventListener("click", () => {
      noirAudio.playKeyClick(false);
      state.accusationSelection.evidenceId = item.id;
      dom.accusationEvidenceList
        .querySelectorAll(".accuse-ev-choice")
        .forEach((el) => el.classList.remove("selected"));
      btn.classList.add("selected");
      validateAccusationSelection();
    });
    dom.accusationEvidenceList.appendChild(btn);
  }

  dom.accusationModal.classList.remove("hidden");
}

function validateAccusationSelection() {
  const ready = Boolean(
    state.accusationSelection.suspectId && state.accusationSelection.evidenceId
  );
  dom.btnConfirmAccusation.disabled = !ready;
}

function submitFinalAccusation() {
  const { suspectId, evidenceId } = state.accusationSelection;
  if (!suspectId || !evidenceId) return;

  closeModal("accusationModal");
  state.caseClosed = true;

  const mayaState = state.suspects.maya;
  const result = evaluateAccusation(suspectId, evidenceId, {
    mayaEvidencePresented: new Set(mayaState.evidencePresented)
  });

  if (!result.won) {
    noirAudio.playTensionSting();
  } else {
    noirAudio.playUnlockPing();
  }

  renderVerdictModal(result);
  renderAll();
}

function renderVerdictModal(result) {
  dom.verdictHeader.classList.remove("win", "loss");
  dom.verdictHeader.classList.add(result.won ? "win" : "loss");

  dom.verdictKicker.textContent = result.won ? "PROSECUTION SUCCESSFUL" : "INVESTIGATION FAILED";
  dom.verdictTitle.textContent = result.verdictHeadline;
  dom.verdictRankStamp.textContent = result.rank;
  dom.verdictRankStamp.style.borderColor = result.won ? "var(--emerald)" : "var(--st-red)";
  dom.verdictRankStamp.style.color = result.won ? "var(--emerald)" : "var(--st-red)";

  dom.verdictExplanation.textContent = result.explanation;

  const questionsUsed = TOTAL_QUESTIONS - state.questionsRemaining;
  dom.verdictMetaGrid.innerHTML = `
    <div class="verdict-stat">
      <span class="verdict-stat-label">ACCUSED SUSPECT</span>
      <span class="verdict-stat-val">${escapeHtml(result.accusedName)}</span>
    </div>
    <div class="verdict-stat">
      <span class="verdict-stat-label">SUBMITTED EXHIBIT</span>
      <span class="verdict-stat-val">${escapeHtml(result.evidenceTitle)}</span>
    </div>
    <div class="verdict-stat">
      <span class="verdict-stat-label">QUESTIONS USED</span>
      <span class="verdict-stat-val">${questionsUsed} / ${TOTAL_QUESTIONS}</span>
    </div>
    <div class="verdict-stat">
      <span class="verdict-stat-label">CLUES UNLOCKED</span>
      <span class="verdict-stat-val">${state.unlockedEvidenceIds.size} / ${EVIDENCE_ITEMS.length}</span>
    </div>
  `;

  dom.truthNarrativeList.innerHTML = CASE_BRIEF.truthReveal.fullNarrative
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");

  dom.verdictModal.classList.remove("hidden");
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (el) el.classList.add("hidden");
}

// ============================================================================
// UTILITIES
// ============================================================================
function getStressColor(stress) {
  if (stress >= 70) return "#ff2a3c";
  if (stress >= 40) return "#f59e0b";
  return "#38bdf8";
}

function formatClockOffset() {
  const used = TOTAL_QUESTIONS - state.questionsRemaining;
  const totalMinutes = used * 2;
  const mm = String(Math.floor(totalMinutes % 60)).padStart(2, "0");
  const ss = String(new Date().getSeconds()).padStart(2, "0");
  return `03:${mm}:${ss}`;
}

function showToast(message, tone = "amber") {
  const toast = document.createElement("div");
  toast.className = `toast ${tone}`;
  toast.textContent = message;
  dom.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3600);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Boot the interrogation terminal
init();
