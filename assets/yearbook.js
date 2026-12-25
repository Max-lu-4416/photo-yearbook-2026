"use strict";

const data = { ...globalThis.yearbookData, land: globalThis.yearbookLand };
const byId = id => document.getElementById(id);
const number = n => n.toLocaleString("zh-CN");
const percent = (n, total) => (n * 100 / total).toFixed(1) + "%";
const shortDate = date => date.slice(5).replace("-", ".");
const longDate = date => `${Number(date.slice(5, 7))} 月 ${Number(date.slice(8, 10))} 日`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const year = 2026;
const datedEntries = Object.entries(data.days).sort(([first], [second]) => first.localeCompare(second));
const peakMonth = data.months.reduce((best, item) => item.count > best.count ? item : best);
const peakDay = datedEntries.reduce((best, item) => item[1].count > best[1].count ? item : best)[0];
const firstDate = datedEntries[0][0];
const lastDate = datedEntries.at(-1)[0];
const hero = data.cover;

byId("hero-photo").src = hero.src;
byId("hero-photo").alt = hero.alt;
byId("hero-caption").textContent = `${hero.location} / ${hero.date.replaceAll("-", ".")}`;
byId("hero-period").textContent = `${firstDate.replaceAll("-", ".")} — ${lastDate.replaceAll("-", ".")}`;
document.querySelector('[data-stat="total"]').textContent = number(data.total);
document.querySelector('[data-stat="days"]').textContent = number(datedEntries.length);
document.querySelector('[data-stat="peak-month"]').innerHTML = `${peakMonth.number}<span>月</span>`;
document.querySelector('[data-stat="peak-day"]').innerHTML = `${peakDay.slice(5, 7)}<span>/</span>${peakDay.slice(8)}`;
byId("active-months").textContent = `分布在 ${data.months.filter(item => item.count).length} 个月`;
byId("peak-caption").textContent = `${number(peakMonth.count)} 张 · 占 ${percent(peakMonth.count, data.total)}`;
byId("peak-day-caption").textContent = `${number(data.days[peakDay].count)} 张 · ${data.stations[data.days[peakDay].spots[0][0]].name}`;
const duplicateTotal = data.categories["重复的相机原始文件"];
const pairedTotal = data.categories["与 RAW 配对的相机直出 JPG"];
const editedTotal = data.categories["同一帧的转换 DNG"] + data.categories["后期合成或工程文件"];
byId("method-counts").textContent = `本次整理了 ${number(data.inventory)} 个图像文件。统计剔除 ${number(duplicateTotal)} 份重复 RAW、${number(pairedTotal)} 张配对 JPG 和 ${number(editedTotal)} 个转换或后期文件。地图归组覆盖 ${number(data.mapped)} 张，其中 ${number(data.gps)} 张有 GPS 记录。`;

const chartLimit = Math.ceil(peakMonth.count / 1000) * 1000;
const ticks = Array.from({length: Math.ceil(chartLimit / 1000) + 1}, (_, index) => index * 1000);
byId("chart-axis").innerHTML = ticks.map(value => (
  `<div class="chart-tick" style="bottom:${value * 100 / chartLimit}%"><span>${number(value)}</span><span class="chart-line"></span></div>`
)).join("");
byId("month-bars").innerHTML = data.months.map(month => (
  `<button type="button" class="month-bar${month.count ? "" : " is-empty"}" data-month="${month.number}"
      aria-label="${month.number} 月，${number(month.count)} 张，${month.days} 个拍摄日" aria-pressed="false">
      <span class="bar-plot" aria-hidden="true"><span class="bar-fill" style="--share:${month.count * 100 / chartLimit}">
        <span class="bar-count">${number(month.count)}</span></span></span>
      <span class="bar-label">${month.number}月</span>
    </button>`
)).join("");

const calendar = byId("calendar-grid");
const daysStart = new Date(Date.UTC(year, 0, 1));
const weekOffset = (daysStart.getUTCDay() + 6) % 7;
const daysInYear = (Date.UTC(year + 1, 0, 1) - daysStart.getTime()) / 86400000;
const daysByIndex = [];
const calendarCells = new Map();
let selectedDate = peakDay;
let selectedMonth = peakMonth.number;

function heat(count) {
  if (!count) return 0;
  if (count < 50) return 1;
  if (count < 150) return 2;
  if (count < 300) return 3;
  if (count < 500) return 4;
  return 5;
}

function populateCalendar() {
  const cells = document.createDocumentFragment();
  for (let index = 0; index < daysInYear; index++) {
    const date = new Date(Date.UTC(year, 0, 1 + index));
    const stamp = date.toISOString().slice(0, 10);
    const week = 1 + Math.floor((index + weekOffset) / 7);
    const weekday = 1 + (index + weekOffset) % 7;
    const count = data.days[stamp]?.count ?? 0;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `day-cell heat-${heat(count)}`;
    button.dataset.date = stamp;
    button.dataset.index = index;
    button.style.gridArea = `${weekday} / ${week}`;
    button.title = `${stamp} · ${number(count)} 张`;
    button.setAttribute("aria-label", button.title);
    button.setAttribute("aria-pressed", "false");
    button.tabIndex = -1;
    daysByIndex.push(stamp);
    calendarCells.set(stamp, button);
    cells.append(button);
    if (date.getUTCDate() === 1) {
      const label = document.createElement("span");
      label.dataset.labelMonth = date.getUTCMonth() + 1;
      label.textContent = `${date.getUTCMonth() + 1}月`;
      label.style.gridColumn = week;
      byId("calendar-months").append(label);
    }
  }
  calendar.append(cells);
}

function renderMonth(month) {
  selectedMonth = month.number;
  byId("month-bars").querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", Number(button.dataset.month) === selectedMonth);
  });
  byId("calendar-months").querySelectorAll("span").forEach(label => {
    label.classList.toggle("picked", Number(label.dataset.labelMonth) === selectedMonth);
  });
  byId("month-detail").innerHTML = `
    <h3 class="month-name">${month.number} 月${month === peakMonth ? " · 全年峰值" : " · 拍摄概览"}</h3>
    <p class="month-highlight">${number(month.count)}<small>张</small></p>
    <div class="month-figures"><span>${month.days} 个拍摄日</span><span>占全年 ${percent(month.count, data.total)}</span></div>
    <p class="month-description">${escapeHtml(month.description)}</p>
    ${month.peak ? `<button type="button" class="text-button" data-peak="${month.peak}">查看最忙的一天 · ${longDate(month.peak)} ↘</button>` : ""}`;
}

function revealCell(button) {
  const scroller = byId("calendar-scroll");
  const buttonBox = button.getBoundingClientRect();
  const scrollBox = scroller.getBoundingClientRect();
  if (buttonBox.right > scrollBox.right || buttonBox.left < scrollBox.left) {
    scroller.scrollLeft += buttonBox.left - scrollBox.left - scroller.clientWidth / 3;
  }
}

function chooseDay(stamp, options = {}) {
  const previous = calendarCells.get(selectedDate);
  previous.tabIndex = -1;
  previous.setAttribute("aria-pressed", "false");
  selectedDate = stamp;
  const current = calendarCells.get(stamp);
  current.tabIndex = 0;
  current.setAttribute("aria-pressed", "true");
  const month = data.months[Number(stamp.slice(5, 7)) - 1];
  if (selectedMonth !== month.number) renderMonth(month);
  if (options.reveal) revealCell(current);
  if (options.focus) current.focus({preventScroll: true});
  const entry = data.days[stamp];
  const details = `
    <span>${stamp}</span>
    <strong>${number(entry?.count ?? 0)} 张</strong>
    ${entry ? entry.spots.map(([id, count]) =>
      `<button type="button" class="text-button" data-station="${id}">${escapeHtml(data.stations[id].name)} · ${number(count)} 张 ↗</button>`
    ).join("") + `<span>${entry.cameras.map(([name]) => escapeHtml(name)).join(" · ")}</span>` :
      "<span>当天在本目录中没有拍摄记录</span>"}`;
  byId("day-detail").innerHTML = details;
}

function jumpToDay(stamp) {
  chooseDay(stamp, {reveal: true, focus: true});
  byId("calendar-title").scrollIntoView({block: "start"});
}

populateCalendar();
renderMonth(peakMonth);
chooseDay(peakDay, {reveal: true});

byId("month-bars").addEventListener("click", event => {
  const button = event.target.closest("button[data-month]");
  if (!button) return;
  const month = data.months[Number(button.dataset.month) - 1];
  renderMonth(month);
  chooseDay(month.peak ?? `${year}-${String(month.number).padStart(2, "0")}-01`, {reveal: true});
});
byId("month-detail").addEventListener("click", event => {
  if (event.target.dataset.peak) jumpToDay(event.target.dataset.peak);
});
calendar.addEventListener("click", event => {
  if (event.target.dataset.date) chooseDay(event.target.dataset.date);
});
calendar.addEventListener("keydown", event => {
  const delta = {ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7}[event.key];
  if (!delta || !event.target.dataset.date) return;
  event.preventDefault();
  const next = Math.max(0, Math.min(daysInYear - 1, Number(event.target.dataset.index) + delta));
  chooseDay(daysByIndex[next], {reveal: true, focus: true});
});

const views = {
  overview: {
    ids: ["xinjiang", "indonesia", "hongkong", "shaanxi", "shanghai", "bangkok", "nanchang"],
    bounds: [78, -12, 125, 47], step: 10,
  },
  xinjiang: {
    ids: data.stations.xinjiang.members, bounds: [79.9, 42.2, 85.65, 45.1], step: 1,
  },
  indonesia: {
    ids: data.stations.indonesia.members, bounds: [111.8, -9.25, 116, -7.35], step: 0.5,
  },
  shanghai: {
    ids: data.stations.shanghai.members, bounds: [121.11, 30.65, 122.2, 31.5], step: 0.25,
  },
};

const mapCanvas = byId("map-canvas");
const mapSurface = byId("map-surface");
const circleLayer = byId("map-markers");
const mapContext = mapCanvas.getContext("2d");
let viewKey = "overview";
let selectedPlace = "xinjiang";
let markerNodes = new Map();
let resizeFrame;

function mapProjection(bounds, width, height) {
  const [left, bottom, right, top] = bounds;
  const north = latitude => Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, latitude)) * Math.PI / 360)) * 180 / Math.PI;
  const centerLon = (left + right) / 2;
  const centerLat = (north(bottom) + north(top)) / 2;
  const scale = Math.min((width - 55) / (right - left), (height - 48) / (north(top) - north(bottom)));
  return (lon, lat) => [width / 2 + (lon - centerLon) * scale, height / 2 - (north(lat) - centerLat) * scale];
}

function tracePolyline(points) {
  points.forEach(([x, y], index) => {
    if (index === 0) mapContext.moveTo(x, y);
    else mapContext.lineTo(x, y);
  });
}

function drawBasemap(view, project, width, height) {
  mapContext.fillStyle = "#102941";
  mapContext.fillRect(0, 0, width, height);
  mapContext.fillStyle = "#2b455d";
  mapContext.strokeStyle = "#56728c";
  mapContext.lineWidth = 0.7;
  for (const polygon of data.land) {
    mapContext.beginPath();
    for (const ring of polygon) {
      tracePolyline(ring.map(([lon, lat]) => project(lon, lat)));
      mapContext.closePath();
    }
    mapContext.fill("evenodd");
    mapContext.stroke();
  }
  const tint = mapContext.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width * 0.75);
  tint.addColorStop(0, "#789bbb06");
  tint.addColorStop(1, "#06142899");
  mapContext.fillStyle = tint;
  mapContext.fillRect(0, 0, width, height);
  const [left, bottom, right, top] = view.bounds;
  mapContext.strokeStyle = "#a4c8ed30";
  mapContext.lineWidth = 0.7;
  mapContext.setLineDash([2, 5]);
  mapContext.beginPath();
  for (let lon = Math.floor(left / view.step - 4) * view.step; lon <= right + 4 * view.step; lon += view.step) {
    const [x] = project(lon, 0);
    tracePolyline([[x, 0], [x, height]]);
  }
  for (let lat = Math.floor(bottom / view.step - 3) * view.step; lat <= top + 3 * view.step; lat += view.step) {
    const [, y] = project(0, lat);
    tracePolyline([[0, y], [width, y]]);
  }
  mapContext.stroke();
  mapContext.setLineDash([]);
}

function drawMarkers(view, project, width, height) {
  const placed = [];
  const candidates = [[0, 0], [0, -37], [0, 37], [39, -15], [-39, 15], [36, 28], [-36, -28], [0, -65], [0, 65], [54, 0], [-54, 0]];
  const highest = Math.max(...view.ids.map(id => data.stations[id].count));
  const maxRadius = width < 475 ? 22 : 28;
  view.ids.toSorted((first, second) => data.stations[second].count - data.stations[first].count).forEach(id => {
    const place = data.stations[id];
    const [lat, lon] = place.position;
    const [anchorX, anchorY] = project(lon, lat);
    const radius = 6 + (maxRadius - 6) * Math.sqrt(place.count / highest);
    const pad = radius + 9;
    const steps = candidates.map(([dx, dy]) => [anchorX + dx, anchorY + dy]);
    const suitable = ([x, y]) => x >= pad && x <= width - pad && y >= pad && y <= height - pad &&
      placed.every(other => Math.hypot(x - other.x, y - other.y) > radius + other.radius + 9);
    const [x, y] = steps.find(suitable) ?? [Math.max(pad, Math.min(width - pad, anchorX)), Math.max(pad, Math.min(height - pad, anchorY))];
    placed.push({x, y, radius});
    const button = markerNodes.get(id);
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
    button.style.setProperty("--size", `${radius * 2}px`);
    if (Math.hypot(x - anchorX, y - anchorY) > 3) {
      mapContext.beginPath();
      tracePolyline([[anchorX, anchorY], [x, y]]);
      mapContext.strokeStyle = "#8ecfffce";
      mapContext.lineWidth = 1;
      mapContext.stroke();
      mapContext.beginPath();
      mapContext.arc(anchorX, anchorY, 2.5, 0, Math.PI * 2);
      mapContext.fillStyle = "#a4dcff";
      mapContext.fill();
    }
  });
}

function paintMap() {
  const {width, height} = mapSurface.getBoundingClientRect();
  if (width < 70 || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  mapCanvas.width = Math.round(width * ratio);
  mapCanvas.height = Math.round(height * ratio);
  mapContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  const view = views[viewKey];
  const project = mapProjection(view.bounds, width, height);
  drawBasemap(view, project, width, height);
  drawMarkers(view, project, width, height);
}

function showPlace(id) {
  selectedPlace = id;
  const place = data.stations[id];
  const photo = data.photos[place.photo];
  const dateRange = place.start === place.end ? place.start : `${place.start} — ${shortDate(place.end)}`;
  byId("place-detail").innerHTML = `
    ${photo ? `<img src="${photo.src}" alt="${escapeHtml(place.name + ' · ' + place.topic)}">` : ""}
    <p class="place-date">${dateRange}</p>
    <div class="place-heading"><h3>${escapeHtml(place.name)}</h3><span class="place-count">${number(place.count)}<small>张</small></span></div>
    <p>${escapeHtml(place.topic)}</p>
    <p>${place.days} 个拍摄日${place.camera ? ` · 最常用 ${escapeHtml(place.camera)}` : ""}</p>
    ${place.members ? `<button class="text-button" type="button" data-open-view="${id}">展开 ${place.members.length} 处分站 ↗</button>` : ""}
    <p class="place-source">${escapeHtml(place.source)}${place.gps ? ` · ${number(place.gps)} 张含 GPS` : ""}</p>`;
  for (const button of circleLayer.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.place === id);
  }
  for (const button of byId("place-list").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.place === id);
  }
}

function showMapView(key, preferred) {
  viewKey = key;
  const view = views[key];
  for (const button of byId("map-filters").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", button.dataset.view === key);
  }
  circleLayer.innerHTML = view.ids.map(id => {
    const stop = data.stations[id];
    return `<button class="map-marker" type="button" data-place="${id}"
      aria-label="${escapeHtml(stop.name)}，${number(stop.count)} 张" aria-pressed="false"></button>`;
  }).join("");
  markerNodes = new Map([...circleLayer.querySelectorAll("button")].map(button => [button.dataset.place, button]));
  byId("place-list").innerHTML = view.ids.map(id => {
    const stop = data.stations[id];
    return `<button class="place-option" type="button" data-place="${id}" aria-pressed="false">${escapeHtml(stop.name)}<span>${number(stop.count)} 张</span></button>`;
  }).join("");
  showPlace(view.ids.includes(preferred) ? preferred : view.ids[0]);
  paintMap();
}

byId("map-filters").addEventListener("click", event => {
  const button = event.target.closest("button[data-view]");
  if (button) showMapView(button.dataset.view, selectedPlace);
});
for (const layer of [circleLayer, byId("place-list")]) {
  layer.addEventListener("click", event => {
    const button = event.target.closest("button[data-place]");
    if (button) showPlace(button.dataset.place);
  });
}
byId("place-detail").addEventListener("click", event => {
  const key = event.target.dataset.openView;
  if (key) {
    showMapView(key);
    byId("map-filters").querySelector(`[data-view="${key}"]`).focus({preventScroll: true});
  }
});
byId("day-detail").addEventListener("click", event => {
  const id = event.target.dataset.station;
  if (!id) return;
  const key = Object.keys(views).find(name => views[name].ids.includes(id));
  showMapView(key, id);
  byId("footprints").scrollIntoView({block: "start"});
});
new ResizeObserver(() => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(paintMap);
}).observe(mapSurface);
showMapView("overview");

const rankSpecs = [
  ["cameras", "机身"],
  ["lenses", "镜头规格"],
  ["focal", "焦距"],
  ["aperture", "光圈"],
  ["shutter", "快门"],
  ["iso", "ISO"],
  ["dates", "拍得最多的日期"],
];

function renderRanks(group) {
  const rankings = data.rankings[group];
  byId("rank-filters").querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", button.dataset.group === group);
  });
  const cards = byId("rank-cards");
  cards.dataset.group = group;
  const metrics = rankSpecs.filter(([key]) => rankings[key].length);
  cards.innerHTML = metrics.map(([key, title]) => {
    const values = rankings[key];
    const list = values.map(([label, value], index) => {
      const item = key === "dates"
        ? `<button type="button" class="text-button rank-date-link" data-date="${label}">${longDate(label)}</button>`
        : `<span>${escapeHtml(label)}</span>`;
      return `<li class="rank-row"><span class="rank-pos">${index + 1}</span><div><div class="rank-label-line">${item}<span>${number(value)} 张</span></div>
        <div class="rank-track" aria-hidden="true"><i class="rank-meter" style="width:${value * 100 / values[0][1]}%"></i></div></div></li>`;
    }).join("");
    return `<article class="panel rank-card${key === "dates" ? " rank-dates" : ""}" data-metric="${key}">
      <h3>${title}</h3>
      <ol class="rank-list">${list}</ol>
      </article>`;
  }).join("");
}

byId("rank-filters").addEventListener("click", event => {
  const button = event.target.closest("button[data-group]");
  if (button) renderRanks(button.dataset.group);
});
byId("rank-cards").addEventListener("click", event => {
  const date = event.target.dataset.date;
  if (date) jumpToDay(date);
});
renderRanks("nikon");
