const DEFAULT_QR_FRAME_COLOR = "#0066ff";
const DEFAULT_ZONE = "4";
const CUSTOM_BAR_STORAGE_KEY = "customColorBar";
const legacyDefaultColors = new Set(["#ff5c5c", "#ff0000", "#3385fe"]);

const qrFrameEl = document.querySelector(".qr-frame");
const zoneNumberEl = document.getElementById("zoneNumber");
const pulseBarEl = document.getElementById("pulseBar");
const pulseBarImgEl =
  document.getElementById("pulseBarImg") ||
  (pulseBarEl ? pulseBarEl.querySelector("img") : null);

if (pulseBarImgEl && !pulseBarImgEl.dataset.defaultSrc) {
  pulseBarImgEl.dataset.defaultSrc = pulseBarImgEl.getAttribute("src") || "";
}

function applySavedColorBar() {
  if (!pulseBarImgEl) {
    return;
  }

  let customBar = null;
  try {
    customBar = localStorage.getItem(CUSTOM_BAR_STORAGE_KEY);
  } catch (err) {
    customBar = null;
  }

  if (customBar && customBar.startsWith("data:image/")) {
    pulseBarImgEl.src = customBar;
  } else if (pulseBarImgEl.dataset.defaultSrc) {
    delete pulseBarImgEl.dataset.fallback;
    pulseBarImgEl.src = pulseBarImgEl.dataset.defaultSrc;
  }
}

function applySavedSettings() {
  let savedColor = null;
  let savedZone = null;
  try {
    savedColor = localStorage.getItem("qrFrameColor");
    savedZone = localStorage.getItem("zoneNumber");
  } catch (err) {
    savedColor = null;
    savedZone = null;
  }

  if (qrFrameEl) {
    if (savedColor && !legacyDefaultColors.has(savedColor.trim().toLowerCase())) {
      qrFrameEl.style.backgroundColor = savedColor;
    } else {
      qrFrameEl.style.backgroundColor = DEFAULT_QR_FRAME_COLOR;
    }
  }

  if (zoneNumberEl) {
    if (savedZone && /^\d+$/.test(savedZone.trim())) {
      zoneNumberEl.textContent = String(parseInt(savedZone, 10));
    } else {
      zoneNumberEl.textContent = DEFAULT_ZONE;
    }
  }

  applySavedColorBar();
}

applySavedSettings();

window.addEventListener("pageshow", applySavedSettings);
window.addEventListener("storage", (event) => {
  if (
    event.key === null ||
    event.key === CUSTOM_BAR_STORAGE_KEY ||
    event.key === "qrFrameColor" ||
    event.key === "zoneNumber"
  ) {
    applySavedSettings();
  }
});

const TOTAL_SECONDS = 60 * 60;
const DEFAULT_INITIAL_REMAINING_SECONDS = TOTAL_SECONDS;

const countdownEl = document.getElementById("countdown");
const progressFillEl = document.getElementById("progressFill");

function parseInitialRemainingSeconds() {
  const urlValue = new URLSearchParams(window.location.search).get("remaining");
  const input = urlValue;
  if (!input) {
    return DEFAULT_INITIAL_REMAINING_SECONDS;
  }

  if (/^\d+$/.test(input)) {
    return Math.min(Math.max(parseInt(input, 10), 0), TOTAL_SECONDS);
  }

  const match = input.match(/^(\d{1,2}):([0-5]\d)$/);
  if (!match) {
    return DEFAULT_INITIAL_REMAINING_SECONDS;
  }

  const minutes = parseInt(match[1], 10);
  const seconds = parseInt(match[2], 10);
  return Math.min(Math.max(minutes * 60 + seconds, 0), TOTAL_SECONDS);
}

const initialRemainingSeconds = parseInitialRemainingSeconds();
const startTimestamp = Date.now();
let lastRenderedSeconds = -1;

function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateTicketTimer() {
  const elapsed = Math.floor((Date.now() - startTimestamp) / 1000);
  const remaining = Math.max(initialRemainingSeconds - elapsed, 0);

  if (remaining !== lastRenderedSeconds) {
    lastRenderedSeconds = remaining;
    countdownEl.textContent = formatClock(remaining);
    progressFillEl.style.width = `${((TOTAL_SECONDS - remaining) / TOTAL_SECONDS) * 100}%`;
  }

  if (remaining === 0) {
    clearInterval(timerInterval);
    clearInterval(pulseInterval);
  }
}

function togglePulseBar() {
  pulseBarEl.classList.toggle("is-hidden");
}

updateTicketTimer();

const timerInterval = setInterval(updateTicketTimer, 250);
const pulseInterval = setInterval(togglePulseBar, 800);
