// Phish & Tell background worker
// Checks every page you open and puts a warning badge on the toolbar icon.
importScripts("riskchecker.js");

const BADGE = {
  high: { text: "!", color: "#dc2626" },
  medium: { text: "?", color: "#f59e0b" },
  low: { text: "", color: "#16a34a" }
};

function isWebPage(url) {
  return typeof url === "string" && /^https?:\/\//i.test(url);
}

function updateBadge(tabId, url) {
  if (!isWebPage(url)) {
    chrome.action.setBadgeText({ tabId, text: "" });
    return;
  }
  const { level } = checkRisk(url);
  const badge = BADGE[level] || BADGE.low;
  chrome.action.setBadgeText({ tabId, text: badge.text });
  chrome.action.setBadgeBackgroundColor({ tabId, color: badge.color });
}

chrome.runtime.onInstalled.addListener(() => {
  console.log("Phish & Tell extension installed.");
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url || changeInfo.status === "complete") {
    updateBadge(tabId, tab.url);
  }
});

chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const tab = await chrome.tabs.get(tabId);
  updateBadge(tabId, tab.url);
});
