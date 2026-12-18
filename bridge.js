const SITES = [
  { id: "youtube", re: /(^|\.)youtube\.com$/ },
  { id: "netflix", re: /(^|\.)netflix\.com$/ },
  { id: "abema", re: /(^|\.)abema\.tv$/ },
  { id: "tver", re: /(^|\.)tver\.jp$/ },
  { id: "prime video", re: /(^|\.)(primevideo\.com|amazon\.co\.jp|amazon\.com)$/ },
];

const siteId = SITES.find((s) => s.re.test(location.hostname))?.id;

const apply = ({ enabled, sites, exclusive, youtube }) => {
  const on = enabled && sites[siteId] !== false;
  const d = document.documentElement.dataset;
  d.autoPip = on ? "1" : "0";
  d.autoPipExclusive = exclusive[siteId] === true ? "1" : "0";
  d.autoPipSkipShorts = youtube.skipShorts !== false ? "1" : "0";
  window.dispatchEvent(new Event("auto-pip-toggle"));
};

const load = () =>
  chrome.storage.sync.get(
    {
      enabled: true,
      sites: {},
      exclusive: { youtube: true },
      youtube: { skipShorts: true },
    },
    apply
  );

load();
chrome.storage.onChanged.addListener((changes, area) => {
  if (
    area === "sync" &&
    (changes.enabled || changes.sites || changes.exclusive || changes.youtube)
  ) load();
});

load();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && (changes.enabled || changes.sites || changes.exclusive)) load();
});

window.addEventListener("auto-pip-playing", () => {
  chrome.runtime.sendMessage({ type: "playing", site: siteId }).catch(() => {});
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type !== "release") return;
  chrome.storage.sync.get({ takeover: true }, ({ takeover }) => {
    if (!takeover) return;
    // 同じサイトかどうかをページ側に伝える
    document.documentElement.dataset.autoPipRelease =
      msg.site && msg.site === siteId ? "same" : "other";
    window.dispatchEvent(new Event("auto-pip-release"));
  });
});
