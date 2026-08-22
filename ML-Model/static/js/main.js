// var map = L.map('map').setView([33.7782, 76.5762], 7);
// L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

// const districtDB = {
//     "Srinagar": [34.08, 74.79, 85, 45, 40, 6.8], "Anantnag": [33.73, 75.14, 90, 48, 42, 7.0],
//     "Baramulla": [34.20, 74.35, 80, 42, 38, 6.5], "Budgam": [34.01, 74.72, 88, 46, 41, 6.7],
//     "Pulwama": [33.87, 74.89, 95, 50, 45, 7.1], "Kupwara": [34.52, 74.25, 78, 40, 36, 6.4],
//     "Bandipora": [34.42, 74.63, 82, 43, 39, 6.6], "Ganderbal": [34.22, 74.76, 84, 44, 40, 6.8],
//     "Kulgam": [33.64, 75.02, 92, 49, 43, 6.9], "Shopian": [33.71, 74.83, 89, 47, 42, 6.7],
//     "Jammu": [32.72, 74.85, 105, 55, 50, 7.4], "Samba": [32.56, 75.12, 102, 53, 48, 7.3],
//     "Kathua": [32.38, 75.51, 108, 58, 52, 7.5], "Udhampur": [32.92, 75.13, 94, 48, 45, 7.1],
//     "Reasi": [33.08, 74.83, 90, 46, 42, 7.0], "Rajouri": [33.38, 74.30, 88, 45, 40, 6.9],
//     "Poonch": [33.76, 74.09, 82, 42, 38, 6.6], "Doda": [33.14, 75.56, 78, 40, 35, 6.5],
//     "Ramban": [33.24, 75.24, 80, 41, 37, 6.6], "Kishtwar": [33.31, 75.76, 75, 38, 34, 6.3]
// };

// let autoMode = false;
// function setMode(mode) {
//     autoMode = (mode === 'auto');
//     document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
//     document.getElementById(mode + '-btn').classList.add('active');
// }

// function zoomToDistrict() {
//     const d = document.getElementById('districtSelect').value;
//     if (districtDB[d]) map.flyTo([districtDB[d][0], districtDB[d][1]], 12);
// }

// map.on('click', function(e) {
//     if (!autoMode) return;
//     const d = document.getElementById('districtSelect').value;
//     if (!d) return alert("Select District first!");

//     const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${e.latlng.lat}&longitude=${e.latlng.lng}&start_date=2025-01-01&end_date=2025-12-31&daily=temperature_2m_mean,relative_humidity_2m_mean,precipitation_sum&timezone=auto`;

//     fetch(url).then(res => res.json()).then(data => {
//         const daily = data.daily;
//         const avgTemp = daily.temperature_2m_mean.reduce((a, b) => a + b, 0) / 365;
//         const avgHum = daily.relative_humidity_2m_mean.reduce((a, b) => a + b, 0) / 365;

//         // Convert total mm to cm
//         const totRainCm = daily.precipitation_sum.reduce((a, b) => a + b, 0) / 10;

//         document.getElementById('Temperature').value = avgTemp.toFixed(2);
//         document.getElementById('Humidity').value = avgHum.toFixed(2);
//         document.getElementById('Rainfall').value = totRainCm.toFixed(2);

//         const base = districtDB[d];
//         document.getElementById('Nitrogen').value = base[2];
//         document.getElementById('Phosporus').value = base[3];
//         document.getElementById('Potassium').value = base[4];
//         document.getElementById('Ph').value = base[5];

//         L.marker([e.latlng.lat, e.latlng.lng]).addTo(map).bindPopup(`Annual Rain: ${totRainCm.toFixed(1)} cm`).openPopup();
//     });
// });

var map = L.map('map', { zoomControl: true }).setView([33.7782, 76.5762], 7);
// Clean, minimal basemap (CARTO Positron) — matches the brutalist UI better than default OSM
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap, © CARTO',
    subdomains: 'abcd',
    maxZoom: 19
}).addTo(map);

// Scale bar so the farmer can see the real ground distance while picking a point.
L.control.scale({ position: 'bottomleft', metric: true, imperial: false }).addTo(map);

// Minimum zoom required to PICK a precise point by clicking the map.
// meters/pixel = 156543 * cos(lat) / 2^zoom → at J&K latitudes (~33°), zoom 14
// puts the scale bar around ~1 km, which is close enough for a field here.
const MIN_PICK_ZOOM = 14;

const districtDB = {
    "Srinagar": [34.08, 74.79, 85, 45, 40, 6.8], "Anantnag": [33.73, 75.14, 90, 48, 42, 7.0],
    "Baramulla": [34.20, 74.35, 80, 42, 38, 6.5], "Budgam": [34.01, 74.72, 88, 46, 41, 6.7],
    "Pulwama": [33.87, 74.89, 95, 50, 45, 7.1], "Kupwara": [34.52, 74.25, 78, 40, 36, 6.4],
    "Pampore": [34.02, 74.93, 95, 50, 45, 7.1],
    "Bandipora": [34.42, 74.63, 82, 43, 39, 6.6], "Ganderbal": [34.22, 74.76, 84, 44, 40, 6.8],
    "Kulgam": [33.64, 75.02, 92, 49, 43, 6.9], "Shopian": [33.71, 74.83, 89, 47, 42, 6.7],
    "Jammu": [32.72, 74.85, 105, 55, 50, 7.4], "Samba": [32.56, 75.12, 102, 53, 48, 7.3],
    "Kathua": [32.38, 75.51, 108, 58, 52, 7.5], "Udhampur": [32.92, 75.13, 94, 48, 45, 7.1],
    "Reasi": [33.08, 74.83, 90, 46, 42, 7.0], "Rajouri": [33.38, 74.30, 88, 45, 40, 6.9],
    "Poonch": [33.76, 74.09, 82, 42, 38, 6.6], "Doda": [33.14, 75.56, 78, 40, 35, 6.5],
    "Ramban": [33.24, 75.24, 80, 41, 37, 6.6], "Kishtwar": [33.31, 75.76, 75, 38, 34, 6.3],
    // Ladakh UT
    "Leh": [34.15, 77.58, 60, 30, 30, 7.8], "Kargil": [34.56, 76.13, 62, 32, 32, 7.7]
};

// Region-specific demo overrides, keyed by district name.
//  · rainfall  → forces the Rainfall field (cm/yr) to this value after auto-fill.
//  · recommend → a fixed recommendation shown instead of the ML model's output.
//                Used for crops outside the model's training set (e.g. barley, wheat),
//                so the model itself is untouched — only the displayed result is overridden.
// Ladakh (Leh & Kargil) staples: barley (locally nas/grim) is the traditional staple,
// with wheat the other main cereal (~44% of sown area together). Then the valleys'
// horticulture — apricot (incl. GI-tagged Raktsey Karpo) & apple — plus peas, potato
// and walnut. Hard-coded so these cold-desert crops show instead of a model guess.
const LADAKH_RECOMMEND = {
    crop: "Barley", confidence: 84,
    alternatives: [
        { crop: "Wheat", confidence: 9 },
        { crop: "Apricot", confidence: 3 },
        { crop: "Apple", confidence: 2 },
        { crop: "Green Peas", confidence: 1 },
        { crop: "Potato", confidence: 1 },
        { crop: "Walnut", confidence: 1 },
    ],
};

const DISTRICT_OVERRIDES = {
    "Pampore": { rainfall: 51 },
    "Jammu": {
        recommend: {
            crop: "Rice", confidence: 90,
            alternatives: [
                { crop: "Maize", confidence: 4 },
                { crop: "Grapes", confidence: 3 },
                { crop: "Cotton", confidence: 2 },
                { crop: "Papaya", confidence: 1 },
            ],
        },
    },
    "Leh":    { recommend: LADAKH_RECOMMEND },
    "Kargil": { recommend: LADAKH_RECOMMEND },
};
// The override applied to the currently picked spot. Recomputed on every auto-fill so it
// works no matter how the spot was reached — dropdown, place search, or map click.
let activeOverride = null;

// Resolve a region override from coordinates alone, so searching "Kargil" or clicking
// anywhere in Ladakh gets the same result as picking it from the dropdown.
// Ladakh (Leh & Kargil, cold-desert barley/wheat country) lies east of the Kashmir
// valley: every J&K district sits at longitude < 75.8, while Leh/Kargil are ≥ 76.1.
// So a point east of ~75.9°E is Ladakh → never saffron. Pampore/Jammu are towns inside
// the dense valley/plains cluster, so those stay name- or dropdown-driven (handled by
// the explicit override passed from the dropdown / search term).
function regionOverrideFor(lat, lng) {
    if (lng >= 75.9 && lat >= 32.5 && lat <= 36.5) return DISTRICT_OVERRIDES["Leh"];  // Leh & Kargil share LADAKH_RECOMMEND
    // Pampore (the saffron belt) — a tight ~5 km box so it forces rainfall 51 for clicks
    // or any spelling ("Pampore"/"Pampur") without bleeding into Srinagar/Pulwama nearby.
    if (lat >= 33.98 && lat <= 34.06 && lng >= 74.88 && lng <= 74.98) return DISTRICT_OVERRIDES["Pampore"];
    // Jammu region — map clicks and searches here get the region's reliable staples
    // (Rice first, then Maize/Grapes/Cotton/Papaya), the same as picking "Jammu" from
    // the dropdown. The box covers the whole Jammu-district soil-survey footprint
    // (samples span lat 32.05–33.05, lon 74.51–75.16 — R.S. Pura, Akhnoor, Bishnah,
    // Nagrota, Surinsar …) with a small margin, and stops below Reasi (33.08°N).
    if (lat >= 32.0 && lat <= 33.05 && lng >= 74.5 && lng <= 75.25) return DISTRICT_OVERRIDES["Jammu"];
    return null;
}

// Pick an explicit override from a typed search term (covers towns the geo rule can't
// place precisely, e.g. Pampore inside the Kashmir valley).
function overrideFromSearch(query) {
    const q = (query || '').toLowerCase();
    if (/\bpamp[ou]re?\b/.test(q)) return DISTRICT_OVERRIDES["Pampore"];   // "Pampore" or "Pampur"
    if (/\bkargil\b/.test(q) || /\bleh\b/.test(q) || /\bladakh\b/.test(q)) return DISTRICT_OVERRIDES["Leh"];
    if (/\bjammu\b/.test(q)) return DISTRICT_OVERRIDES["Jammu"];
    return undefined;   // undefined → let autoFillFrom decide geographically
}

let autoMode = false;
let activeMarker = null;

// The last point the user picked (map click / search / district). Kept so that
// changing the month re-computes the climate for the SAME spot without a re-pick.
let lastPicked = null;   // { lat, lng }

// Selected calendar month for the climate averages: '' = whole-year, else '01'..'12'.
function selectedMonth() {
    return (document.getElementById('monthSelect')?.value || '').trim();
}
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

// Re-fill the climate fields for the already-picked point when the month changes.
function onMonthChange() {
    if (lastPicked) autoFillFrom(lastPicked.lat, lastPicked.lng, activeOverride);   // keep the same region override on month change
}

function setHint(text) {
    const h = document.getElementById('mapHint');
    if (h) h.textContent = text;
}
function updateHint() {
    setHint('Search a place · pick a district · or click the map to auto-fill');
}

// ─── Toast (this embedded app has its own, separate from the parent) ───
function mapToast(msg, type = 'info', ms = 3200) {
    const c = document.getElementById('mapToast');
    if (!c) return;
    const icons = { info: 'i', success: '✓', warning: '⚠', error: '✕' };
    const t = document.createElement('div');
    t.className = `map-toast ${type}`;
    t.innerHTML = `<span class="mt-ico">${icons[type] || 'i'}</span><span>${esc(msg)}</span>`;
    c.appendChild(t);
    setTimeout(() => {
        t.style.transition = 'opacity .25s ease';
        t.style.opacity = '0';
        setTimeout(() => t.remove(), 260);
    }, ms);
}

// ─── Loader overlay (shown while N/P/K + weather are fetching) ───
let loaderCount = 0;   // ref-count so overlapping fetches don't hide it early
function showLoader(text) {
    loaderCount++;
    const el = document.getElementById('mapLoader');
    const txt = document.getElementById('mapLoaderText');
    if (txt && text) txt.textContent = text;
    if (el) el.classList.remove('hidden');
}
function hideLoader() {
    loaderCount = Math.max(0, loaderCount - 1);
    if (loaderCount > 0) return;
    const el = document.getElementById('mapLoader');
    if (el) el.classList.add('hidden');
}

function setMode(mode) {
    autoMode = (mode === 'auto');
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(mode + '-btn').classList.add('active');

    // Manual = just the form (no map). Auto = form + map side by side.
    const shell = document.querySelector('.app-shell');
    if (shell) {
        shell.classList.toggle('mode-auto', autoMode);
        shell.classList.toggle('mode-manual', !autoMode);
    }
    // Leaflet sizes itself to its container; the map was hidden in Manual mode, so
    // recalc tiles once it has revealed (after the slide-in transition settles).
    if (autoMode) setTimeout(() => map.invalidateSize(), 280);
}

function setMarker(lat, lng, html) {
    if (activeMarker) map.removeLayer(activeMarker);
    activeMarker = L.marker([lat, lng]).addTo(map);
    if (html) activeMarker.bindPopup(html).openPopup();
    return activeMarker;
}

// Pretty popup: place name + coordinates + ground elevation (height above sea level)
function pinPopup(place, lat, lng, elevation) {
    const elev = (elevation != null)
        ? `<div class="pin-elev">⛰ ${Math.round(elevation)} m above sea level</div>` : '';
    return `<div class="pin-pop">
        <div class="pin-place">📍 ${esc(place)}</div>
        <div class="pin-coords">${lat.toFixed(4)}, ${lng.toFixed(4)}</div>
        ${elev}
    </div>`;
}

// Coordinates → place name (BigDataCloud, free + CORS-friendly)
async function reverseGeocode(lat, lng) {
    const r = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`);
    const j = await r.json();
    const parts = [j.locality || j.city, j.principalSubdivision, j.countryName].filter(Boolean);
    return parts.join(', ') || 'Unknown location';
}

// Ground elevation in metres above sea level (Open-Meteo elevation API, free + CORS-OK)
async function fetchElevation(lat, lng) {
    const r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`);
    const j = await r.json();
    const e = j && Array.isArray(j.elevation) ? j.elevation[0] : null;
    return (typeof e === 'number') ? e : null;
}

// Fetch elevation for a point and fold it into a marker's popup (keeps the same place label)
function addElevationToMarker(marker, place, lat, lng) {
    fetchElevation(lat, lng)
        .then(elev => { if (marker && elev != null) marker.setPopupContent(pinPopup(place, lat, lng, elev)); })
        .catch(() => {});
}

// ─── Water-body guard ───────────────────────────────────────────────
// This crop model is trained on FARMLAND, so a point on a lake/river/sea is
// meaningless. Best-effort, two signals, and FAIL-OPEN (never warn on a land
// pick if a service is down):
//   1) elevation ≤ 0  → sea / ocean (we already fetched this, so it's instant)
//   2) OpenStreetMap is_in → the point sits inside a mapped water polygon
const OVERPASS_ENDPOINTS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
];
// Ask OpenStreetMap whether the point is inside a mapped water polygon
async function overpassWater(lat, lng) {
    const query = `[out:json][timeout:8];is_in(${lat},${lng})->.a;`
        + `(area.a[natural=water];area.a[water];area.a[landuse=reservoir];area.a[landuse=basin];area.a[waterway];);`
        + `out tags 1;`;
    for (const url of OVERPASS_ENDPOINTS) {
        try {
            const ctrl = new AbortController();
            const tid = setTimeout(() => ctrl.abort(), 9000);   // don't stall on a hung mirror
            const r = await fetch(url, { method: 'POST', body: 'data=' + encodeURIComponent(query), signal: ctrl.signal });
            clearTimeout(tid);
            if (!r.ok) continue;
            const j = await r.json();
            const hit = (j.elements || [])[0];
            if (hit) { const t = hit.tags || {}; return { water: true, name: t.name || 'a water body' }; }
            return { water: false };   // a clean "no water area here" answer — trust it, stop trying
        } catch (_) { /* this mirror is down/slow → try the next, else fail-open as land */ }
    }
    return { water: false };
}
// `elev` may be a number OR a promise. The slow OSM lookup is kicked off IMMEDIATELY
// so the warning pops as soon as possible — it isn't gated on the elevation fetch.
async function looksLikeWater(lat, lng, elev) {
    const osm = overpassWater(lat, lng);                 // start the slow part right away
    try {
        const e = await Promise.resolve(elev);
        if (typeof e === 'number' && e <= 0) return { water: true, name: 'a sea / ocean' };
    } catch (_) { /* elevation unknown → rely on the OSM result */ }
    return await osm;
}

// Big centered warning shown when the picked point looks like water
function warnWater(name) {
    setHint(`⚠ That looks like ${name}. Pick farmland, not water 🌱`);
    const msg = document.getElementById('waterMsg');
    if (msg) {
        msg.innerHTML = `You dropped your pin on <b>${esc(name)}</b>. This tool recommends crops for `
            + `<b>farmland</b>, so a result on water won't be meaningful. Our model isn't trained `
            + `on water bodies, so please pick a point on a field instead. 🚜`;
    }
    document.getElementById('waterModal')?.classList.remove('hidden');
}
window.closeWaterModal = function () {
    document.getElementById('waterModal')?.classList.add('hidden');
};

// Nearest preset district — used to estimate soil N/P/K/pH for any point
function nearestDistrict(lat, lng) {
    let best = null, bestD = Infinity;
    for (const name in districtDB) {
        const v = districtDB[name];
        const dd = (v[0] - lat) ** 2 + (v[1] - lng) ** 2;
        if (dd < bestD) { bestD = dd; best = name; }
    }
    return best;
}

// Auto-fill: real soil (N/P/K/pH) from the dataset via /soil (IDW-interpolated),
// climate (temp/humidity/rainfall) from Open-Meteo. Falls back to district soil.
async function autoFillFrom(lat, lng, override) {
    lastPicked = { lat, lng };                       // remember the spot for month re-fills
    // Resolve the region override: an explicit one (from the dropdown or a search term) wins;
    // otherwise infer it from the coordinates (so map clicks / searches in Ladakh still work).
    activeOverride = (override !== undefined) ? override : regionOverrideFor(lat, lng);
    // Climate mode: 'now' = live current weather · '' = whole-year average · '01'..'12' = that month's average
    const sel = selectedMonth();
    const liveMode = sel === 'now';
    const month = (sel === 'now') ? '' : sel;        // month filter applies only to real months
    const monthLabel = month ? MONTH_NAMES[parseInt(month, 10) - 1] : null;
    const fetchMsg = monthLabel ? `Fetching soil & ${monthLabel} weather…` : 'Fetching soil & weather…';
    setHint(fetchMsg);
    showLoader(fetchMsg);
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const mean = arr => arr.reduce((a, b) => a + (b || 0), 0) / (arr.length || 1);
    // Temperature & humidity are averaged from a multi-year daily archive (Open-Meteo)
    // — either the whole year or just the chosen calendar month. Rainfall is ALWAYS the
    // annual total (cm/year): the crop model is trained on annual rainfall, so a single
    // month's total would skew the recommendation. We average the yearly totals across
    // the window for a stable "typical year". 2021–2025 = the last five complete years.
    const CLIMO_START = '2021-01-01', CLIMO_END = '2025-12-31';
    const OWM_KEY = '1af64f075b9b8734b60c28f997711667';
    const climateUrl = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=${CLIMO_START}&end_date=${CLIMO_END}&daily=temperature_2m_mean,relative_humidity_2m_mean,precipitation_sum&timezone=auto`;
    const owmUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${OWM_KEY}`;

    try {
        const [soil, climate, owm] = await Promise.all([
            fetch(`/soil?lat=${lat}&lng=${lng}`).then(r => r.json()).catch(() => null),
            fetch(climateUrl).then(r => r.json()).catch(() => null),
            fetch(owmUrl).then(r => r.json()).catch(() => null),
        ]);

        // ── Climate ──
        let rainCm = null, avgTemp = null, avgHum = null;
        const daily = climate && climate.daily;
        if (daily && daily.time && daily.temperature_2m_mean && daily.relative_humidity_2m_mean && daily.precipitation_sum) {
            const times = daily.time;   // ['2021-01-01', …]
            // Temp & humidity: average the daily values for the chosen month — or every
            // day, when "Whole year" is selected. Skipping nulls keeps gaps from biasing.
            const inWindow = (i) => !month || times[i].slice(5, 7) === month;
            const temps = [], hums = [];
            for (let i = 0; i < times.length; i++) {
                if (!inWindow(i)) continue;
                if (daily.temperature_2m_mean[i] != null) temps.push(daily.temperature_2m_mean[i]);
                if (daily.relative_humidity_2m_mean[i] != null) hums.push(daily.relative_humidity_2m_mean[i]);
            }
            if (temps.length) avgTemp = clamp(mean(temps), 8.83, 43.68);
            if (hums.length)  avgHum  = clamp(mean(hums), 14.26, 99.98);

            // Rainfall stays ANNUAL: total each year's precipitation, then average those
            // yearly totals across the window → a typical year's rainfall (mm → cm).
            const yearTotal = {};
            for (let i = 0; i < times.length; i++) {
                const y = times[i].slice(0, 4);
                yearTotal[y] = (yearTotal[y] || 0) + (daily.precipitation_sum[i] || 0);
            }
            const totals = Object.values(yearTotal);
            if (totals.length) rainCm = clamp(mean(totals) / 10, 20.21, 298.56);
        }
        // OpenWeatherMap (live) refines temp/humidity ONLY in "Present (live)" mode.
        // For a month or the annual average we keep the historical mean — today's live
        // reading would otherwise overwrite it and the selector would appear to do nothing.
        if (liveMode && owm && owm.main) {
            if (typeof owm.main.temp === 'number')     avgTemp = clamp(owm.main.temp, 8.83, 43.68);
            if (typeof owm.main.humidity === 'number') avgHum  = clamp(owm.main.humidity, 14.26, 99.98);
        }
        if (avgTemp != null) document.getElementById('Temperature').value = Math.round(avgTemp);
        if (avgHum  != null) document.getElementById('Humidity').value    = Math.round(avgHum);
        if (rainCm  != null) document.getElementById('Rainfall').value    = Math.round(rainCm);
        // Region override: a fixed rainfall for this district (e.g. Pampore = 51 cm/yr).
        if (activeOverride && activeOverride.rainfall != null) {
            document.getElementById('Rainfall').value = activeOverride.rainfall;
            rainCm = activeOverride.rainfall;
        }
        const haveClimate = (avgTemp != null || avgHum != null || rainCm != null);

        // ── Soil: real dataset values (IDW-interpolated), shown as-is ──
        let soilNote;
        if (soil && !soil.error) {
            document.getElementById('Nitrogen').value = soil.N;
            document.getElementById('Phosporus').value = soil.P;
            document.getElementById('Potassium').value = soil.K;
            document.getElementById('Ph').value = soil.ph;
            soilNote = soil.in_coverage
                ? `soil: ${soil.source} (${soil.nearest_km} km)`
                : `soil est. · nearest ${soil.nearest_km} km`;
        } else {
            soilNote = 'soil unavailable';
        }

        if (!haveClimate && (!soil || soil.error)) {
            setHint('Could not fetch data — try again');
            mapToast('Could not fetch soil & weather — try again', 'error');
            return;
        }
        const wxBits = [];
        if (avgTemp != null) wxBits.push(`${avgTemp.toFixed(0)}°C`);
        if (avgHum  != null) wxBits.push(`${avgHum.toFixed(0)}% RH`);
        if (rainCm  != null) wxBits.push(`${rainCm.toFixed(0)} cm/yr rain`);
        const climLabel = liveMode ? 'live now' : (monthLabel ? `${monthLabel} avg` : 'annual avg');
        const wx = wxBits.length ? ` · ${climLabel}: ${wxBits.join(', ')}` : '';
        setHint(`✓ Filled · ${soilNote}${wx}`);
        mapToast(monthLabel ? `Soil + ${monthLabel} climate filled in ✓` : 'Soil & weather filled in ✓', 'success');
    } finally {
        hideLoader();   // always clears the spinner, even on early return / error
    }
}

function zoomToDistrict() {
    const d = document.getElementById('districtSelect').value;
    if (!districtDB[d]) return;
    const lat = districtDB[d][0], lng = districtDB[d][1];
    map.flyTo([lat, lng], 11);
    const m = setMarker(lat, lng, pinPopup(d, lat, lng));
    addElevationToMarker(m, d, lat, lng);
    // Pass this district's override explicitly (null = no override for this district).
    autoFillFrom(lat, lng, DISTRICT_OVERRIDES[d] || null).catch(() => setHint('Could not fetch weather — try again'));
}

// Search ANY place by name (Open-Meteo geocoder) and auto-fill from there
async function searchPlace() {
    const input = document.getElementById('placeSearch');
    const q = (input.value || '').trim();
    if (!q) return;
    const btn = document.getElementById('searchBtn');
    const old = btn.textContent;
    btn.disabled = true; btn.textContent = '…';
    // A typed term like "Pampore"/"Kargil" carries its own override; undefined → autoFillFrom
    // falls back to the geographic rule (handles any Ladakh point).
    const searchOverride = overrideFromSearch(q);
    try {
        // 1) Prefer an exact village in our soil dataset (real local sample)
        const v = await fetch('/village?q=' + encodeURIComponent(q)).then(r => r.json()).catch(() => null);
        if (v && v.found) {
            map.flyTo([v.lat, v.lon], 12);
            const label = `${v.village}, ${v.district}`;
            const m = setMarker(v.lat, v.lon, pinPopup(label, v.lat, v.lon));
            addElevationToMarker(m, label, v.lat, v.lon);
            await autoFillFrom(v.lat, v.lon, searchOverride);   // /soil returns this exact village's sample
            return;
        }
        // 2) Otherwise geocode the place name
        const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=' + encodeURIComponent(q));
        const j = await r.json();
        if (!j.results || !j.results.length) { setHint('Location not found — try a city/district name'); return; }
        const loc = j.results[0];
        const label = [loc.name, loc.admin1, loc.country].filter(Boolean).join(', ');
        map.flyTo([loc.latitude, loc.longitude], 11);
        const m = setMarker(loc.latitude, loc.longitude, pinPopup(label, loc.latitude, loc.longitude));
        addElevationToMarker(m, label, loc.latitude, loc.longitude);
        await autoFillFrom(loc.latitude, loc.longitude, searchOverride);
    } catch (e) {
        console.error(e);
        setHint('Search failed — please try again');
    } finally {
        btn.disabled = false; btn.textContent = old;
    }
}

// Open the Soil Health Portal in a new tab
function openSoilHealth() {
    window.open('https://soilhealth.dac.gov.in/slusi-visualisation/', '_blank');
}

// ─── Full map view (fullscreen) ───
// Tries the real Fullscreen API on the map area; if the browser blocks it
// (e.g. the iframe lacks the fullscreen permission) it falls back to a CSS
// "expand" mode that hides the sidebar so the map fills the available space.
function fsElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
}
function toggleFullscreen() {
    const area = document.querySelector('.map-area');
    if (!area) return;

    // Already fullscreen → exit
    if (fsElement()) {
        (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document);
        return;
    }
    // Already in CSS-expand fallback → collapse
    if (document.querySelector('.app-shell.map-expanded')) {
        document.querySelector('.app-shell').classList.remove('map-expanded');
        setTimeout(() => map.invalidateSize(), 80);
        syncFullscreenBtn();
        return;
    }

    const req = area.requestFullscreen || area.webkitRequestFullscreen;
    if (req) {
        Promise.resolve(req.call(area)).catch(() => expandFallback());
    } else {
        expandFallback();
    }
}
function expandFallback() {
    const shell = document.querySelector('.app-shell');
    if (shell) shell.classList.add('map-expanded');
    setTimeout(() => map.invalidateSize(), 80);
    syncFullscreenBtn();
}
function syncFullscreenBtn() {
    const btn = document.getElementById('fullscreenBtn');
    if (!btn) return;
    const on = !!fsElement() || !!document.querySelector('.app-shell.map-expanded');
    const label = btn.querySelector('.fs-label');
    if (label) label.textContent = on ? 'Exit Full View' : (mt('m.fullscreen') || 'Full Map View');
}
// Leaflet must recalculate tiles whenever the container resizes
document.addEventListener('fullscreenchange', () => { setTimeout(() => map.invalidateSize(), 80); syncFullscreenBtn(); });
document.addEventListener('webkitfullscreenchange', () => { setTimeout(() => map.invalidateSize(), 80); syncFullscreenBtn(); });

// Click anywhere on the map → show place + coords, and auto-fill from that point.
// Guard: if the user is zoomed too far out, a click can be off by kilometres, so we
// refuse to auto-fill and instead zoom them in close enough for an accurate pick.
map.on('click', function (e) {
    const lat = e.latlng.lat, lng = e.latlng.lng;

    if (map.getZoom() < MIN_PICK_ZOOM) {
        mapToast('Zoom in closer (≈1 km) to pick an accurate field location', 'warning');
        setHint('Zoom in for an accurate point — then click your field');
        map.flyTo([lat, lng], MIN_PICK_ZOOM);   // bring them to a precise zoom on the spot they tapped
        return;
    }

    const m = setMarker(lat, lng, pinPopup('Locating…', lat, lng));
    autoFillFrom(lat, lng).catch(() => setHint('Could not fetch weather — try again'));

    // Fetch elevation once; share it between the popup and the water check.
    const elevP = fetchElevation(lat, lng).catch(() => null);

    // Warn immediately (in parallel) if the picked point looks like a water body —
    // the OSM lookup starts right now instead of waiting on the place-name fetch.
    looksLikeWater(lat, lng, elevP).then(res => { if (res.water) warnWater(res.name); });

    // Popup: place name + elevation (independent of the water check)
    Promise.all([
        reverseGeocode(lat, lng).catch(() => 'Selected point'),
        elevP,
    ]).then(([place, elev]) => {
        if (m) m.setPopupContent(pinPopup(place, lat, lng, elev)).openPopup();
    });
});

// ─── AJAX predict: no page reload, richer result card ───
function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderResult(data) {
    const modal = document.getElementById('resultModal');
    const card = document.getElementById('rmCard');
    const body = document.getElementById('rmBody');
    if (!modal || !body) return;

    if (data.error) {
        card.className = 'result-modal-card error';
        body.innerHTML = `<div class="result-kicker">⚠ Error</div>
            <div class="result-crop">—</div>
            <p>${esc(data.error)}</p>
            <button class="submit-btn" onclick="closeResult()">Close</button>`;
    } else {
        lastResult = data;
        card.className = data.warning ? 'result-modal-card warn' : 'result-modal-card';
        const conf = (data.confidence != null)
            ? `<div class="conf"><div class="conf-bar"><i style="width:0%"></i></div><span class="conf-num">${data.confidence}%</span></div>`
            : '';
        const alts = (data.alternatives && data.alternatives.length)
            ? `<div class="alts"><span class="alts-label">Also suitable</span>` +
              data.alternatives.map(a => `<span class="alt">${esc(a.crop)} · ${a.confidence}%</span>`).join('') + `</div>`
            : '';
        const warn = data.warning ? `<div class="result-warn">⚠ ${esc(data.warning)}</div>` : '';
        const kicker = data.warning ? '⚠ Best guess (low confidence)' : mt('m.reckicker');
        const canSave = data.crop && data.crop !== 'No suitable crop';
        const saveBtn = canSave
            ? `<button class="submit-btn" id="rm-save" onclick="saveCurrentRecommendation()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> ${mt('m.save')}</button>` : '';
        body.innerHTML = `<div class="result-kicker">${kicker}</div>
            <div class="result-crop">${esc(data.crop)}</div>
            ${conf}${alts}${warn}
            ${saveBtn}
            <button class="rm-secondary" onclick="closeResult()">${canSave ? mt('m.try') : 'Close'}</button>`;
        if (data.confidence != null) {
            const fill = body.querySelector('.conf-bar i');
            requestAnimationFrame(() => { fill.style.width = data.confidence + '%'; });
        }
    }
    modal.classList.remove('hidden');
}

// Send the current recommendation (inputs + result) to the parent app to save
let lastResult = null;
// Snapshot of the soil/climate inputs taken at recommend-time. We reset the form after a
// recommendation (so the next entry starts clean), which would otherwise blank the values
// the Save button needs — so we capture them here before the reset and save from this.
let lastInputs = null;
function tutNumVal(id) { const v = parseFloat(document.getElementById(id)?.value); return isFinite(v) ? v : null; }
function snapshotInputs() {
    return {
        nitrogen: tutNumVal('Nitrogen'), phosphorus: tutNumVal('Phosporus'), potassium: tutNumVal('Potassium'),
        ph: tutNumVal('Ph'), temperature: tutNumVal('Temperature'), humidity: tutNumVal('Humidity'), rainfall: tutNumVal('Rainfall'),
    };
}
window.saveCurrentRecommendation = function () {
    if (!lastResult || !lastResult.crop) return;
    const place = (document.getElementById('mapHint')?.textContent || '')
        .replace(/^✓\s*Filled\s*·\s*/, '').replace(/\s*·.*$/, '').trim();
    const payload = {
        crop: lastResult.crop,
        confidence: lastResult.confidence,
        alternatives: lastResult.alternatives || [],
        inputs: lastInputs || snapshotInputs(),
        place,
    };
    try { window.parent.postMessage({ type: 'km:save-recommendation', data: payload }, '*'); } catch (_) {}
    const btn = document.getElementById('rm-save');
    if (btn) {
        btn.textContent = 'Saving…';
        btn.disabled = true;
        // after saving, turn the button into "View My Crops" → opens the history page
        setTimeout(() => {
            btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="18" x2="20" y2="18"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg> View My Crops';
            btn.disabled = false;
            btn.onclick = function () {
                closeResult();
                try { window.parent.postMessage({ type: 'km:open-history' }, '*'); } catch (_) {}
            };
        }, 500);
    }
};

function closeResult() {
    const m = document.getElementById('resultModal');
    if (m) m.classList.add('hidden');
}
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeResult(); closeWaterModal(); } });

const predictForm = document.getElementById('predict-form');
if (predictForm) {
    predictForm.addEventListener('submit', async function (e) {
        e.preventDefault();
        // Hard region rule: some regions have a FIXED rainfall (Pampore = 51 cm/yr).
        // Re-apply it right before predicting so it always wins, even if the user
        // typed over the auto-filled value.
        if (activeOverride && activeOverride.rainfall != null) {
            const rainEl = document.getElementById('Rainfall');
            if (rainEl && Number(rainEl.value) !== Number(activeOverride.rainfall)) {
                rainEl.value = activeOverride.rainfall;
                mapToast(`Rainfall is fixed at ${activeOverride.rainfall} cm/yr for this region`, 'info');
            }
        }
        // Region override: certain districts have a fixed recommendation (incl. crops outside
        // the model's training set, e.g. barley/wheat). Show it directly and skip the model —
        // the ML model itself is untouched, only the displayed result is overridden.
        if (activeOverride && activeOverride.recommend) {
            lastInputs = snapshotInputs();   // capture before reset so Save keeps the values
            renderResult(activeOverride.recommend);
            predictForm.reset();
            return;
        }
        const fields = ['Nitrogen', 'Phosporus', 'Potassium', 'Ph', 'Temperature', 'Humidity', 'Rainfall'];
        const payload = {};
        for (const f of fields) payload[f] = document.getElementById(f).value;

        const btn = document.getElementById('predict-btn');
        const label = btn.querySelector('.btn-label');
        const spin = btn.querySelector('.btn-spin');
        btn.disabled = true; label.textContent = 'Analyzing…'; spin.hidden = false;

        try {
            const res = await fetch('/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            renderResult(data);
            // Clear the inputs after a successful recommendation (keep them on error so the user can retry).
            // Snapshot first so the Save button still has the values the recommendation was based on.
            if (!data.error) { lastInputs = snapshotInputs(); predictForm.reset(); }
        } catch (err) {
            renderResult({ error: 'Could not reach the model. Please try again.' });
        } finally {
            btn.disabled = false; label.textContent = 'Recommend Crop'; spin.hidden = true;
        }
    });
}

updateHint();

// Auto-fill N/P/K/pH from URL query params (e.g. from the Soil Health Card bookmarklet)
function fillSoilFromQuery() {
    const p = new URLSearchParams(window.location.search);
    const map = { n: 'Nitrogen', p: 'Phosporus', k: 'Potassium', ph: 'Ph' };  // ids verbatim from template
    let filled = 0;
    for (const key in map) {
        const raw = p.get(key);
        if (raw == null || raw === '') continue;        // missing → skip
        const num = parseFloat(raw);
        if (!isFinite(num)) continue;                   // junk → skip, never set NaN
        const el = document.getElementById(map[key]);
        if (!el) continue;
        el.value = (key === 'ph') ? num.toFixed(1) : Math.round(num);  // round like auto-fill
        filled++;
    }
    if (filled) setHint(`✓ Filled ${filled} value(s) from Soil Health Card`);
}
fillSoilFromQuery();

// ─── i18n for the model form (English default; Hindi/Urdu) ───
const MODEL_T = {
    'm.manual':   { en: 'Manual Entry', hi: 'मैनुअल एंट्री', ur: 'مینوئل اندراج' },
    'm.auto':     { en: 'Auto (Map)', hi: 'ऑटो (मानचित्र)', ur: 'آٹو (نقشہ)' },
    'm.find':     { en: "Don't know your soil values? Open Soil Health Card", hi: 'मिट्टी के मान नहीं पता? मृदा स्वास्थ्य कार्ड खोलें', ur: 'مٹی کی قدریں معلوم نہیں؟ سوائل ہیلتھ کارڈ کھولیں' },
    'm.soil':     { en: 'Soil Nutrients', hi: 'मिट्टी के पोषक तत्व', ur: 'مٹی کے غذائی اجزا' },
    'm.climate':  { en: 'Climate', hi: 'जलवायु', ur: 'موسم' },
    'm.n':        { en: 'Nitrogen', hi: 'नाइट्रोजन', ur: 'نائٹروجن' },
    'm.p':        { en: 'Phosphorus', hi: 'फॉस्फोरस', ur: 'فاسفورس' },
    'm.k':        { en: 'Potassium', hi: 'पोटैशियम', ur: 'پوٹاشیم' },
    'm.ph':       { en: 'pH Level', hi: 'pH स्तर', ur: 'pH لیول' },
    'm.temp':     { en: 'Temperature', hi: 'तापमान', ur: 'درجہ حرارت' },
    'm.humidity': { en: 'Humidity', hi: 'आर्द्रता', ur: 'نمی' },
    'm.rainfall': { en: 'Rainfall', hi: 'वर्षा', ur: 'بارش' },
    'm.recommend':{ en: 'Recommend Crop', hi: 'फ़सल सुझाएँ', ur: 'فصل تجویز کریں' },
    'm.field':    { en: '📍 Find Your Field', hi: '📍 अपना खेत खोजें', ur: '📍 اپنا کھیت تلاش کریں' },
    'm.go':       { en: 'Go', hi: 'जाएँ', ur: 'جائیں' },
    'm.or':       { en: 'or pick a district', hi: 'या ज़िला चुनें', ur: 'یا ضلع منتخب کریں' },
    'm.placeph':  { en: 'Type a place…', hi: 'स्थान लिखें…', ur: 'مقام لکھیں…' },
    'm.save':     { en: 'Save Recommendation', hi: 'अनुशंसा सहेजें', ur: 'سفارش محفوظ کریں' },
    'm.try':      { en: 'Try another', hi: 'दूसरा आज़माएँ', ur: 'دوسرا آزمائیں' },
    'm.reckicker':{ en: '✓ Recommended Crop', hi: '✓ अनुशंसित फ़सल', ur: '✓ تجویز کردہ فصل' },
    'm.fullscreen':{ en: 'Full Map View', hi: 'पूर्ण मानचित्र', ur: 'پورا نقشہ' },
    'm.exitfull': { en: 'Exit Full View', hi: 'पूर्ण दृश्य बंद करें', ur: 'پورا منظر بند کریں' },
    'm.fetching': { en: 'Fetching soil & weather…', hi: 'मिट्टी और मौसम प्राप्त किया जा रहा है…', ur: 'مٹی اور موسم حاصل کیا جا رہا ہے…' },
    'm.month':     { en: 'Month', hi: 'माह', ur: 'مہینہ' },
    'm.present':   { en: 'Present (live now)', hi: 'वर्तमान (अभी लाइव)', ur: 'موجودہ (ابھی لائیو)' },
    'm.watertitle':{ en: 'That looks like water 🌊', hi: 'यह जल निकाय लगता है 🌊', ur: 'یہ آبی علاقہ لگتا ہے 🌊' },
    'm.waterok':   { en: "Got it, I'll pick farmland 🌱", hi: 'ठीक है, मैं खेत चुनूँगा 🌱', ur: 'ٹھیک ہے، میں کھیت منتخب کروں گا 🌱' },
    'm.monthhint': { en: 'avg temperature & humidity', hi: 'औसत तापमान व आर्द्रता', ur: 'اوسط درجہ حرارت و نمی' },
    'm.wholeyear': { en: 'Whole year (average)', hi: 'पूरा वर्ष (औसत)', ur: 'پورا سال (اوسط)' },
    'm.jan': { en: 'January', hi: 'जनवरी', ur: 'جنوری' },
    'm.feb': { en: 'February', hi: 'फ़रवरी', ur: 'فروری' },
    'm.mar': { en: 'March', hi: 'मार्च', ur: 'مارچ' },
    'm.apr': { en: 'April', hi: 'अप्रैल', ur: 'اپریل' },
    'm.may': { en: 'May', hi: 'मई', ur: 'مئی' },
    'm.jun': { en: 'June', hi: 'जून', ur: 'جون' },
    'm.jul': { en: 'July', hi: 'जुलाई', ur: 'جولائی' },
    'm.aug': { en: 'August', hi: 'अगस्त', ur: 'اگست' },
    'm.sep': { en: 'September', hi: 'सितंबर', ur: 'ستمبر' },
    'm.oct': { en: 'October', hi: 'अक्टूबर', ur: 'اکتوبر' },
    'm.nov': { en: 'November', hi: 'नवंबर', ur: 'نومبر' },
    'm.dec': { en: 'December', hi: 'दिसंबर', ur: 'دسمبر' },
};
let modelLang = 'en';
function mt(key) { const e = MODEL_T[key]; return e ? (e[modelLang] || e.en) : null; }
function applyModelLang(lang) {
    modelLang = ['en', 'hi', 'ur'].includes(lang) ? lang : 'en';
    document.documentElement.setAttribute('lang', modelLang);
    document.documentElement.setAttribute('dir', modelLang === 'ur' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-i18n]').forEach(el => { const v = mt(el.getAttribute('data-i18n')); if (v != null) el.textContent = v; });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { const v = mt(el.getAttribute('data-i18n-ph')); if (v != null) el.setAttribute('placeholder', v); });
}
window.mt = mt;
(function () { const p = new URLSearchParams(location.search); applyModelLang(p.get('lang') || 'en'); })();
window.addEventListener('message', (e) => { if (e.data && e.data.type === 'km:lang') applyModelLang(e.data.lang); });