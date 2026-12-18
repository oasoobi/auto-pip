const SITES = [
  { id: "youtube", label: "YouTube" },
  { id: "netflix", label: "Netflix" },
  { id: "abema", label: "ABEMA" },
  { id: "tver", label: "TVer" },
  { id: "prime", label: "Prime Video" },
];

const toggle = document.getElementById("toggle");
const stateEl = document.getElementById("state");
const sitesEl = document.getElementById("sites");

let state = {
  enabled: true, sites: {}, takeover: true,
  exclusive: { youtube: true },
  youtube: { skipShorts: true },
};

const createRow = (label, checked, onChange) => {
  const row = document.createElement("label");
  row.className = "row";

  const name = document.createElement("span");
  name.textContent = label;

  const sw = document.createElement("span");
  sw.className = "switch";

  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = checked;
  input.addEventListener("change", () => onChange(input.checked));

  const track = document.createElement("span");
  track.className = "track";

  sw.append(input, track);
  row.append(name, sw);
  return row;
};

const render = () => {
  toggle.checked = state.enabled;
  stateEl.textContent = state.enabled
    ? "タブを切り替えるとPiPで再生"
    : "オフ";
  sitesEl.classList.toggle("off", !state.enabled);
  chrome.action.setBadgeText({ text: state.enabled ? "" : "OFF" });

  sitesEl.innerHTML = "";
  for (const s of SITES) {
    sitesEl.appendChild(
      createRow(s.label, state.sites[s.id] !== false, (checked) => {
        state.sites[s.id] = checked;
        chrome.storage.sync.set({ sites: state.sites });
        if (s.id === "youtube") render();
      })
    );

    if (s.id === "youtube") {
      const sub = createRow(
        "ショート動画ではPiPにしない",
        state.youtube.skipShorts !== false,
        (checked) => {
          state.youtube.skipShorts = checked;
          chrome.storage.sync.set({ youtube: state.youtube });
        }
      );
      sub.classList.add("sub");
      if (state.sites.youtube === false) sub.classList.add("disabled");
      sitesEl.appendChild(sub);
    }
  }

  const optionsEl = document.getElementById("options");
  optionsEl.innerHTML = "";
  optionsEl.appendChild(
    createRow("別タブで再生したら前のタブを止める", state.takeover !== false, (checked) => {
      state.takeover = checked;
      chrome.storage.sync.set({ takeover: checked });
      render();
    })
  );

  const exclusiveEl = document.getElementById("exclusive");
  exclusiveEl.classList.toggle("off", state.takeover === false);
  exclusiveEl.innerHTML = "";
  for (const s of SITES) {
    exclusiveEl.appendChild(
      createRow(s.label, state.exclusive[s.id] === true, (checked) => {
        state.exclusive[s.id] = checked;
        chrome.storage.sync.set({ exclusive: state.exclusive });
      })
    );
  }
};

chrome.storage.sync.get(
  {
    enabled: true, sites: {}, takeover: true,
    exclusive: { youtube: true },
    youtube: { skipShorts: true },
  },
  (v) => {
    state = v;
    render();
  }
);

toggle.addEventListener("change", () => {
  state.enabled = toggle.checked;
  chrome.storage.sync.set({ enabled: state.enabled });
  render();
});
