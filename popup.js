const SITES = [
  { id: "youtube", label: "YouTube" },
  { id: "netflix", label: "Netflix" },
  { id: "abema", label: "ABEMA" },
  { id: "tver", label: "TVer" },
  { id: "prime", label: "Prime Video" },
];

const DEFAULTS = {
  enabled: true,
  sites: {},
  takeover: true,
  exclusive: { youtube: true },
  youtube: { skipShorts: true },
};

const toggle = document.getElementById("toggle");
const stateEl = document.getElementById("state");
const sitesEl = document.getElementById("sites");
const optionsEl = document.getElementById("options");
const exclusiveEl = document.getElementById("exclusive");

let state = structuredClone(DEFAULTS);
const refs = { site: {}, exclusive: {}, takeover: null, skip: null, skipRow: null };

// スイッチ付きの行を作る(row と input を返す)
const createRow = (label, onChange) => {
  const row = document.createElement("label");
  row.className = "row";

  const name = document.createElement("span");
  name.textContent = label;

  const sw = document.createElement("span");
  sw.className = "switch";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.addEventListener("change", () => onChange(input.checked));

  const track = document.createElement("span");
  track.className = "track";

  sw.append(input, track);
  row.append(name, sw);
  return { row, input };
};

// 画面を最初に1回だけ作る
const build = () => {
  for (const s of SITES) {
    const { row, input } = createRow(s.label, (checked) => {
      state.sites[s.id] = checked;
      chrome.storage.sync.set({ sites: state.sites });
      update();
    });
    refs.site[s.id] = input;
    sitesEl.appendChild(row);

    // YouTubeだけサブ設定
    if (s.id === "youtube") {
      const sub = createRow("ショート動画ではPiPにしない", (checked) => {
        state.youtube.skipShorts = checked;
        chrome.storage.sync.set({ youtube: state.youtube });
      });
      sub.row.classList.add("sub");
      refs.skip = sub.input;
      refs.skipRow = sub.row;
      sitesEl.appendChild(sub.row);
    }
  }

  const takeover = createRow("別タブで再生したら前のタブを止める", (checked) => {
    state.takeover = checked;
    chrome.storage.sync.set({ takeover: checked });
    update();
  });
  refs.takeover = takeover.input;
  optionsEl.appendChild(takeover.row);

  for (const s of SITES) {
    const { row, input } = createRow(s.label, (checked) => {
      state.exclusive[s.id] = checked;
      chrome.storage.sync.set({ exclusive: state.exclusive });
    });
    refs.exclusive[s.id] = input;
    exclusiveEl.appendChild(row);
  }
};

// 状態を画面に反映する(要素は作り直さない)
const update = () => {
  toggle.checked = state.enabled;
  stateEl.textContent = state.enabled ? "タブを切り替えるとPiPで再生" : "オフ";
  sitesEl.classList.toggle("off", !state.enabled);

  chrome.action.setBadgeText({ text: state.enabled ? "" : "OFF" });
  chrome.action.setBadgeBackgroundColor({ color: "#FF0033" });

  for (const s of SITES) {
    refs.site[s.id].checked = state.sites[s.id] !== false;
    refs.exclusive[s.id].checked = state.exclusive[s.id] === true;
  }
  refs.skip.checked = state.youtube.skipShorts !== false;
  refs.skipRow.classList.toggle("disabled", state.sites.youtube === false);

  refs.takeover.checked = state.takeover !== false;
  exclusiveEl.classList.toggle("off", state.takeover === false);
};

toggle.addEventListener("change", () => {
  state.enabled = toggle.checked;
  chrome.storage.sync.set({ enabled: state.enabled });
  update();
});

chrome.storage.sync.get(DEFAULTS, (v) => {
  state = v;
  build();
  update();
});
