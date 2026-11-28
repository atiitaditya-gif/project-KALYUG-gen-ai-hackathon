import { REGIONS } from "./regions.js";
import { fetchRegions, searchRegion } from "./api.js";
import { classifyAqi } from "./aqi.js";
import { validateQuery } from "./validate.js";
import { createAirScene } from "./viz3d.js";

const $ = (id) => document.getElementById(id);
const regions = [...REGIONS];
let data = [];
let selected = null;
const scene = createAirScene($("scene"));
if (!scene) $("scene-fallback").hidden = false;

/** Build DOM nodes with textContent only, so API data can never inject HTML. */
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderList() {
  const list = $("regions");
  list.replaceChildren();
  for (const item of data) {
    const zone = classifyAqi(item.aqi);
    const button = el("button", "", "card");
    button.type = "button";
    button.style.setProperty("--zone", zone?.color ?? "#6b7280");
    button.setAttribute("aria-pressed", String(selected === item.name));
    button.append(
      el("span", item.name, "card-name"),
      el("span", item.aqi === null ? "N/A" : String(Math.round(item.aqi)), "card-aqi"),
      el("span", zone ? zone.name : "NO DATA", "card-zone")
    );
    button.addEventListener("click", () => select(item.name));
    const li = el("li");
    li.append(button);
    list.append(li);
  }
}

function fillList(id, items) {
  $(id).replaceChildren(...items.map((t) => el("li", t)));
}

function select(name) {
  const item = data.find((d) => d.name === name);
  const zone = classifyAqi(item?.aqi);
  if (!item || !zone) return;
  selected = name;
  $("detail-name").textContent = item.name;
  $("detail-aqi").textContent = String(Math.round(item.aqi));
  $("detail-zone").textContent = zone.name;
  $("detail-zone").style.color = zone.color;
  $("detail-summary").textContent = zone.summary;
  $("detail-time").textContent = item.time ? `Updated ${item.time} (local time)` : "";
  fillList("pros", zone.pros);
  fillList("cons", zone.cons);
  $("pollutants").replaceChildren(
    ...Object.entries(item.pollutants).map(([k, v]) =>
      el("li", `${k}: ${Number.isFinite(v) ? v.toFixed(1) : "N/A"} \u00b5g/m\u00b3`)
    )
  );
  $("scene").setAttribute(
    "aria-label",
    `3D view of air over ${item.name}: ${zone.name}, AQI ${Math.round(item.aqi)}. More particles mean worse air.`
  );
  scene?.update(item.aqi, zone.color);
  renderList();
}

async function load() {
  const status = $("status");
  status.textContent = "Loading live air quality...";
  try {
    data = await fetchRegions(regions);
    status.textContent = `Live data for ${data.length} regions. Updated ${new Date().toLocaleTimeString()}.`;
    renderList();
    select(selected ?? data[0].name);
  } catch {
    status.textContent = "Could not load live data. Check your internet connection and press Refresh.";
  }
}

$("search-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const check = validateQuery($("search").value);
  if (!check.ok) {
    $("status").textContent = "Enter a region name using letters only (2 to 60 characters).";
    return;
  }
  try {
    const found = await searchRegion(check.value);
    if (!found) {
      $("status").textContent = "Region not found. Try another name.";
      return;
    }
    if (!regions.some((r) => r.name === found.name)) regions.unshift(found);
    selected = found.name;
    $("search").value = "";
    await load();
  } catch {
    $("status").textContent = "Search failed. Please try again.";
  }
});

$("refresh").addEventListener("click", load);
setInterval(load, 10 * 60 * 1000);
load();
