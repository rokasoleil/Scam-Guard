// Phish & Tell popup: checks the current tab's link and explains the result.

const LEVELS = {
  high: { label: "HIGH RISK", color: "#dc2626" },
  medium: { label: "BE CAREFUL", color: "#f59e0b" },
  low: { label: "LOOKS SAFE", color: "#16a34a" }
};

function render(result) {
  const level = LEVELS[result.level] || LEVELS.low;

  document.getElementById("riskScore").textContent = result.score + "%";
  document.getElementById("riskLabel").textContent = level.label;
  document.getElementById("domain").textContent = result.hostname || "Unknown";

  const circle = document.getElementById("riskCircle");
  circle.style.borderColor = level.color;
  circle.style.color = level.color;
  document.getElementById("riskLabel").style.color = level.color;

  const list = document.getElementById("reasons");
  list.innerHTML = "";
  const reasons = result.reasons.length
    ? result.reasons
    : ["No warning signs found. Still double-check before entering a password."];
  for (const reason of reasons) {
    const li = document.createElement("li");
    li.textContent = reason;
    list.appendChild(li);
  }

  const box = document.getElementById("reasonsBox");
  box.className = "warning-box " + result.level;
  document.getElementById("reasonsTitle").textContent =
    result.level === "low" ? "What we checked" : "Why we flagged it";

  // Only offer "Go back" when the page looks risky
  document.getElementById("safeBtn").style.display = result.level === "low" ? "none" : "block";
  const proceed = document.getElementById("proceedBtn");
  proceed.textContent = result.level === "low" ? "Close" : "Proceed Anyway";
  proceed.className = result.level === "low" ? "close-btn" : "danger-btn";
}

function renderNotAWebPage() {
  document.getElementById("riskScore").textContent = "--";
  document.getElementById("riskLabel").textContent = "NOTHING TO SCAN";
  document.getElementById("domain").textContent = "Open a website, then click Phish & Tell.";
  document.getElementById("reasonsBox").style.display = "none";
  document.getElementById("safeBtn").style.display = "none";
  document.getElementById("proceedBtn").textContent = "Close";
  document.getElementById("proceedBtn").className = "close-btn";
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.url || !/^https?:\/\//i.test(tab.url)) {
    renderNotAWebPage();
    return;
  }
  render(checkRisk(tab.url));
}

document.getElementById("safeBtn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id) {
    chrome.tabs.goBack(tab.id).catch(() => {});
  }
  window.close();
});

document.getElementById("proceedBtn").addEventListener("click", () => {
  window.close();
});

init();
