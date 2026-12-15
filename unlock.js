// Krillion counts the dates in this list toward your streak (they're days it
// forgave after an outage) without adding games or scores. Filling in the last
// STREAK days gives a STREAK-day best streak, which unlocks every buddy.
const KEY = "krillion:voided-zero-cleared:v1";
const OURS = "krillion-unlocker:added";
const STREAK = 150;

function recentDays() {
  const today = new Date();
  const base = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = [];
  for (let i = 0; i < STREAK; i++) days.push(new Date(base - i * 864e5).toISOString().slice(0, 10));
  return days;
}

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) ?? []; } catch { return []; }
}

function unlock() {
  const days = recentDays();
  const current = read(KEY);
  const added = new Set(read(OURS));
  for (const d of days) if (!current.includes(d)) added.add(d);
  localStorage.setItem(KEY, JSON.stringify([...new Set([...current, ...days])].sort()));
  localStorage.setItem(OURS, JSON.stringify([...added].sort()));
}

function relock() {
  const added = new Set(read(OURS));
  const left = read(KEY).filter((d) => !added.has(d));
  if (left.length) localStorage.setItem(KEY, JSON.stringify(left));
  else localStorage.removeItem(KEY);
  localStorage.removeItem(OURS);
}

function apply(on) {
  if (on) unlock();
  else if (localStorage.getItem(OURS)) relock();
}

chrome.storage.local.get({ enabled: true }, ({ enabled }) => apply(enabled));

chrome.storage.onChanged.addListener((changes) => {
  if (!changes.enabled) return;
  apply(changes.enabled.newValue);
  location.reload();
});
