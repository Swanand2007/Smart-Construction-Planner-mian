let currentData = {};
const bhkImages = {
    "1BHK": [
        "https://images.unsplash.com/photo-1600607686109-040b5619a8e1?w=800&h=500&fit=crop",
        "https://images.unsplash.com/photo-1583608205776-bfd35f931b9d?w=800&h=500&fit=crop",
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=500&fit=crop"
    ],
    "2BHK": [
        "https://images.unsplash.com/photo-1600566752355-357079c1b6d3?w=800&h=500&fit=crop",
        "https://images.unsplash.com/photo-1600606754529-0b26b2b97e4f?w=800&h=500&fit=crop",
        "https://images.unsplash.com/photo-1571896349840-f9d4f55e9e6b?w=800&h=500&fit=crop"
    ],
    "Duplex": [
        "https://images.unsplash.com/photo-1558618047-3c8c76ca3350?w=800&h=500&fit=crop",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=500&fit=crop",
        "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800&h=500&fit=crop"
    ]
};

function getRegionFactor(region) {
    if (region === "Tier3") return 0.9;
    if (region === "Tier2") return 1.0;
    if (region === "Metro") return 1.2;
    return 1.0;
}

/* ---------- PAGE 1: PLOT ---------- */
function initPlotPage() {
    const form = document.getElementById("plotForm");
    if (!form) return;

    form.addEventListener("submit", e => {
        e.preventDefault();
        const length = parseFloat(document.getElementById("length").value);
        const width = parseFloat(document.getElementById("width").value);
        const direction = document.getElementById("direction").value;
        const region = document.getElementById("region").value;
        const budget = parseFloat(document.getElementById("budget").value);

        const base = { length, width, direction, region, budget };
        localStorage.setItem("scp_base", JSON.stringify(base));
        window.location.href = "lifestyle.html";
    });
}

/* ---------- PAGE 2: LIFESTYLE ---------- */
function initLifestylePage() {
    const form = document.getElementById("lifestyleForm");
    if (!form) return;

    const base = JSON.parse(localStorage.getItem("scp_base") || "null");
    if (!base) {
        window.location.href = "plot.html";
        return;
    }

    form.addEventListener("submit", e => {
        e.preventDefault();
        const hostGuests = document.getElementById("hostGuests").checked;
        const workFromHome = document.getElementById("workFromHome").checked;
        const kids = document.getElementById("kids").checked;
        const elderly = document.getElementById("elderly").checked;
        const expansion = document.querySelector('input[name="expansion"]:checked').value;

        const all = { ...base, hostGuests, workFromHome, kids, elderly, expansion };
        computeResults(all);
        localStorage.setItem("scp_data", JSON.stringify(currentData));
        window.location.href = "results-top.html";
    });
}

/* ---------- MAIN COMPUTATION ---------- */
function computeResults(input) {
    const { length, width, direction, region, budget,
            hostGuests, workFromHome, kids, elderly, expansion } = input;

    const area = length * width;

    let houseType = area < 800 ? "1BHK Compact House" :
                   area <= 1500 ? "2BHK Family House" : "Duplex / Villa";

    let architecture = direction === "East" ? "Modern East-Facing (Living East)" :
                     direction === "North" ? "Vastu North-Facing Design" :
                     direction === "South" ? "Contemporary South Design" :
                     "Minimalist West-Facing";

    let interior = budget < 1000000 ? "Budget Minimal" :
                 budget <= 3000000 ? "Modern Modular" : "Luxury Premium";

    const regionFactor = getRegionFactor(region);

    let baseConstRate = area < 800 ? 1600 : area <= 1500 ? 1800 : 2200;
    let baseIntRate = budget < 1000000 ? 600 : budget <= 3000000 ? 900 : 1500;
    let archRate = 300;

    let constRate = Math.round(baseConstRate * regionFactor);
    let intRate = Math.round(baseIntRate * regionFactor);

    const rawTotal = area * (constRate + intRate + archRate);

    let budgetNote = "";
    if (rawTotal > budget * 1.15) {
        constRate = Math.round(constRate * 0.9);
        intRate = Math.round(intRate * 0.85);
        budgetNote = "⚠️ Plan is above budget, so engine suggested slightly lower material / interior band to move total closer to your target.";
    } else if (rawTotal < budget * 0.8) {
        intRate = Math.round(intRate * 1.1);
        budgetNote = "ℹ️ Your budget allows better interior finish; suggesting a slightly higher interior band.";
    } else {
        budgetNote = "✅ Estimated total is roughly aligned with your entered budget band.";
    }

    const constTotal = area * constRate;
    const intTotal = area * intRate;
    const archTotal = area * archRate;
    const grandTotal = constTotal + intTotal + archTotal;

    const houseKey = houseType.split(" ")[0];

    currentData = {
        area, length, width, direction, budget, region,
        houseType, architecture, interior,
        constRate, intRate, archRate,
        constTotal, intTotal, archTotal, grandTotal,
        houseKey,
        hostGuests, workFromHome, kids, elderly, expansion,
        budgetNote
    };
}

/* ---------- PAGE 3: RESULTS TOP ---------- */
function initResultsTopPage() {
    const areaEl = document.getElementById("areaResult");
    if (!areaEl) return;

    const data = JSON.parse(localStorage.getItem("scp_data") || "null");
    if (!data) {
        window.location.href = "plot.html";
        return;
    }
    currentData = data;

    areaEl.textContent = `${data.area.toFixed(2)} sq.ft`;
    document.getElementById("houseTypeResult").innerHTML = `<strong>${data.houseType}</strong>`;
    document.getElementById("architectureResult").innerHTML = `<strong>${data.architecture}</strong>`;
    document.getElementById("interiorResult").innerHTML = `<strong>${data.interior}</strong>`;

    document.getElementById("constRate").textContent = `₹${data.constRate}`;
    document.getElementById("intRate").textContent = `₹${data.intRate}`;
    document.getElementById("archRate").textContent = `₹${data.archRate}`;
    document.getElementById("constTotal").textContent = `₹${data.constTotal.toLocaleString()}`;
    document.getElementById("intTotal").textContent = `₹${data.intTotal.toLocaleString()}`;
    document.getElementById("archTotal").textContent = `₹${data.archTotal.toLocaleString()}`;
    document.getElementById("grandTotal").textContent = `₹${data.grandTotal.toLocaleString()}`;
    document.getElementById("budgetNote").textContent = data.budgetNote;

    const area = data.area;
    const houseKey = data.houseKey;
    let previewData;

    if (houseKey === "1BHK") {
        if (area <= 400) {
            previewData = {
                title: "Ultra‑Compact 1BHK Studio",
                desc: "Combined bedroom + living zone (~180 sq.ft), compact kitchen (~60 sq.ft), common bath (~40 sq.ft), multipurpose space (~80 sq.ft). Best for single user or very compact usage.",
                rooms: "Studio (Bed + Living) + 1 Bath + Kitchen",
                entrances: "1 Main Door",
                windows: "2 Windows",
                parking: "Scooter / Bike"
            };
        } else if (area <= 600) {
            previewData = {
                title: "Compact 1BHK Layout",
                desc: "Single bedroom (~150 sq.ft) + attached/common bath, open kitchen (~70–80 sq.ft), living‑dining (~150–180 sq.ft), small sit‑out/balcony. Suitable for young couples / small families.",
                rooms: "1 Bed + 1 Bath + Kitchen + Living",
                entrances: "1 Main Door (can be East/North facing)",
                windows: "3–4 Windows",
                parking: "2‑Wheeler"
            };
        } else {
            previewData = {
                title: "Spacious 1BHK Premium Layout",
                desc: "Large bedroom (~170–190 sq.ft) with wardrobe space, attached bath, L‑shaped kitchen (~90 sq.ft), separate dining + living (~200 sq.ft), balcony / utility (~60–80 sq.ft).",
                rooms: "1 Large Bed + 1 Bath + Kitchen + Dining + Living",
                entrances: "1 Main Door + Service/Utility Access",
                windows: "4–5 Windows + Balcony",
                parking: "Car (compact) + 2‑Wheeler"
            };
        }
    } else if (houseKey === "2BHK") {
        previewData = {
            title: "Spacious 2BHK Family Home",
            desc: "Master bedroom (~200 sq.ft) + ensuite, guest bedroom (~150 sq.ft), pooja (~30 sq.ft), modular kitchen (~100 sq.ft), dining‑living (~300 sq.ft), 1–2 balconies.",
            rooms: "2 Bed + 2 Bath + Pooja + Kitchen + Dining",
            entrances: "Main + Optional Service Entry",
            windows: "8 Windows + 1–2 Balconies",
            parking: "Car + 2‑Wheeler"
        };
    } else {
        previewData = {
            title: "Luxury Duplex Villa",
            desc: "3 bedrooms (approx. 250/200/150 sq.ft) with attached baths, living room (~400 sq.ft), family lounge (~200 sq.ft), kitchen (~150 sq.ft), terrace garden (~300 sq.ft), optional home theatre.",
            rooms: "3 Bed + 4 Bath + Lounge + Theatre",
            entrances: "Grand Main + Service Door",
            windows: "12 Large Windows + Terrace Access",
            parking: "2 Cars + 2‑Wheelers"
        };
    }

    document.getElementById("previewTitle").textContent = previewData.title;
    document.getElementById("previewDesc").textContent = previewData.desc;
    document.getElementById("roomsCount").textContent = previewData.rooms;
    document.getElementById("entrances").textContent = previewData.entrances;
    document.getElementById("windows").textContent = previewData.windows;
    document.getElementById("parking").textContent = previewData.parking;

    document.getElementById("toBottomPage").addEventListener("click", () => {
        window.location.href = "results-bottom.html";
    });
    document.getElementById("restartFromPlot").addEventListener("click", () => {
        localStorage.removeItem("scp_base");
        localStorage.removeItem("scp_data");
        window.location.href = "plot.html";
    });
}

/* ---------- PAGE 4: RESULTS BOTTOM ---------- */
function initResultsBottomPage() {
    const lifeEl = document.getElementById("lifestyleSummaryText");
    if (!lifeEl) return;

    const data = JSON.parse(localStorage.getItem("scp_data") || "null");
    if (!data) {
        window.location.href = "plot.html";
        return;
    }
    currentData = data;

    buildLifestyleSummary(data);
    buildSustainabilityHints(data);
    buildExpansionAdvice(data);
    buildSmartHomeHints(data);
    buildShareLinks(data, data.grandTotal);

    document.getElementById("backToTopPage").addEventListener("click", () => {
        window.location.href = "results-top.html";
    });
    document.getElementById("restartAll").addEventListener("click", () => {
        localStorage.removeItem("scp_base");
        localStorage.removeItem("scp_data");
        window.location.href = "plot.html";
    });
}

/* ---------- TEXT SECTIONS ---------- */
function buildLifestyleSummary(data) {
    let parts = [];
    if (data.hostGuests) parts.push("larger living / dining space and guest‑friendly circulation");
    if (data.workFromHome) parts.push("a quiet corner or dedicated workspace near natural light");
    if (data.kids) parts.push("safe movement paths and a small play / study zone");
    if (data.elderly) parts.push("ground‑floor bedroom and minimal level changes");

    const el = document.getElementById("lifestyleSummaryText");
    if (parts.length === 0) {
        el.textContent = "Standard circulation with balanced bedroom and living sizes. You can refine requirements with your architect for more personalization.";
    } else {
        el.textContent = "Planner recommends giving priority to " + parts.join(", ") +
            ". These priorities can be reflected while finalizing the detailed floor plan.";
    }
}

function buildSustainabilityHints(data) {
    const list = document.getElementById("sustainabilityList");
    const items = [];

    if (data.direction === "East" || data.direction === "North") {
        items.push("Orient living / work zones to the East/North side for softer daylight and reduced artificial lighting needs.");
    } else {
        items.push("Use shading devices and light‑coloured exterior paint on South/West walls to cut heat gain.");
    }

    items.push("Provide roof‑top solar panel provision; for a typical 2–3 kW system you can target noticeable savings in electricity bills over 7–8 years.");
    items.push("Plan rainwater harvesting pit near setback area; harvested water can support borewell recharge and gardening.");
    items.push("Cross‑ventilation: keep opposite‑side windows in living and bedrooms wherever plot shape allows.");
    items.push("Use LED lighting and efficient fans/ACs to reduce running cost of the house.");

    list.innerHTML = items.map(x => `<li>${x}</li>`).join("");
}

function buildExpansionAdvice(data) {
    const el = document.getElementById("expansionText");
    const area = data.area;
    let text;

    if (data.expansion === "none") {
        text = "Expansion not prioritised. Current house can be fully optimised for present usage, with only basic structural margin for minor future changes.";
    } else if (data.expansion === "vertical") {
        text = "Keep structural design and column layout ready for one extra floor. Discuss higher foundation / column sizes with structural engineer so that future first‑floor addition is simpler.";
    } else {
        text = "Reserve side / rear setback as potential zone for adding one room or extending living area later. Keep plumbing and electrical routes planned so extension is easier.";
    }

    if (area < 600) {
        text += " Since the plot is compact, vertical growth (adding another floor) is usually more practical than horizontal expansion.";
    } else if (area > 1500) {
        text += " The larger plot size allows both garden space and future built‑up addition if required.";
    }

    el.textContent = text;
}

function buildSmartHomeHints(data) {
    const list = document.getElementById("smartHomeList");
    const items = [];

    items.push("Concealed conduits for future smart switches and dimmers in living room and master bedroom.");
    items.push("Wi‑Fi router point kept near centre of the house to improve smart‑device connectivity.");
    items.push("Door‑bell and main gate provision suitable for video door‑phone or smart lock in future.");
    items.push("Camera points at parking / main gate corners, with separate power socket nearby.");
    if (data.budget > 2500000) {
        items.push("Budget band allows basic smart‑lighting and a few sensors (motion / door) from the start.");
    } else {
        items.push("Even with a modest budget, empty conduits and proper power points keep smart‑home upgrade ready for later.");
    }

    list.innerHTML = items.map(x => `<li>${x}</li>`).join("");
}

function buildShareLinks(data, grandTotal) {
    const summary =
`Smart Construction Planner Summary:
Plot: ${data.length} ft x ${data.width} ft (${data.area.toFixed(0)} sq.ft)
Facing: ${data.direction}, Region band: ${data.region}
Suggested house type: ${data.houseType}
Interior level: ${data.interior}
Approx. total cost: ₹${grandTotal.toLocaleString()}

Lifestyle focus: ${data.hostGuests ? "Hosts guests, " : ""}${data.workFromHome ? "Work-from-home, " : ""}${data.kids ? "Kids, " : ""}${data.elderly ? "Elderly, " : ""}`;

    currentData.shareSummary = summary;

    const waUrl = "https://wa.me/?text=" + encodeURIComponent(summary);
    const wa = document.getElementById("waShare");
    if (wa) wa.href = waUrl;

    const copyBtn = document.getElementById("copySummaryBtn");
    if (copyBtn) copyBtn.onclick = copySummary;
}

function copySummary() {
    if (!currentData.shareSummary) {
        const s = document.getElementById("copyStatus");
        if (s) s.textContent = "Generate plan first.";
        return;
    }
    navigator.clipboard.writeText(currentData.shareSummary)
        .then(() => {
            const s = document.getElementById("copyStatus");
            if (s) s.textContent = "Summary copied. Paste into WhatsApp / email.";
        })
        .catch(() => {
            const s = document.getElementById("copyStatus");
            if (s) s.textContent = "Copy not supported in this browser.";
        });
}

/* ---------- 3D MODAL ---------- */
function open3DPreview() {
    const modal = document.getElementById("modelModal");
    if (!modal || !currentData.houseKey) return;
    const images = bhkImages[currentData.houseKey] || bhkImages["2BHK"];
    const imageGrid = document.getElementById("modelImages");
    imageGrid.innerHTML = images.map(img =>
        `<img src="${img}" alt="3D ${currentData.houseKey} Reference" class="model-image"
              onclick="window.open('${img}','_blank');">`
    ).join("");
    const title = document.getElementById("modalTitle");
    if (title) title.textContent = `${currentData.houseType} – 3D References`;
    modal.classList.add("show");
    document.body.style.overflow = "hidden";
}

function close3DPreview() {
    const modal = document.getElementById("modelModal");
    if (!modal) return;
    modal.classList.remove("show");
    document.body.style.overflow = "auto";
}

window.addEventListener("click", function(e) {
    const modal = document.getElementById("modelModal");
    if (modal && e.target === modal) close3DPreview();
});

/* ---------- AUTO INIT ---------- */
document.addEventListener("DOMContentLoaded", () => {
    initPlotPage();
    initLifestylePage();
    initResultsTopPage();
    initResultsBottomPage();
});
