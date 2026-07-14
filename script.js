/* =========================================================
   SINGAPORE TRIP APP
   Vanilla JS, no build step, no dependencies.
   State lives in localStorage under STORAGE_KEY.
   ========================================================= */
(function(){
"use strict";

const STORAGE_KEY = "sgtrip:v1";

/* ---------------------------------------------------------
   MRT LINE REFERENCE (real LTA line colours + codes)
   --------------------------------------------------------- */
const LINES = {
  DT: { name:"Downtown Line",    color:"var(--mrt-dt)", stations:"Telok Ayer (home) · Chinatown · Bayfront · Downtown · Bugis" },
  NE: { name:"North East Line",  color:"var(--mrt-ne)", stations:"Chinatown · Clarke Quay · Dhoby Ghaut · Little India · HarbourFront" },
  EW: { name:"East West Line",   color:"var(--mrt-ew)", stations:"Changi Airport (CG) · Tanah Merah · Bugis · Outram Park" },
  NS: { name:"North South Line", color:"var(--mrt-ns)", stations:"Khatib · Orchard · Dhoby Ghaut · Newton · City Hall" }
};

/* ---------------------------------------------------------
   DEFAULT TRIP DATA
   --------------------------------------------------------- */
function defaultTrip(){
  return {
    crew: ["MJ","Jurris","Geo","Kenneth","Galland","Kent"],
    hostel: { name:"Wink Capsule Hostel Downtown", mrt:"Telok Ayer (DT2)", coord:[1.2810,103.8482] },
    days: [
      {
        id:"d1", date:"2026-09-07", label:"Day 1", theme:"Arrival & Jewel Changi",
        sub:"Land, drop bags at Jewel, ease into the humidity",
        items:[
          { time:"14:00", type:"Arrival", title:"Touch down at Changi", desc:"Clear immigration, collect bags. Tap a contactless card at the gantry on your way out — no need to buy anything in advance." },
          { time:"15:00", type:"Attraction", title:"Jewel Changi Airport", desc:"Rain Vortex, Canopy Park, Shiseido Forest Valley — all before you've even left the airport. Light dinner at B2 basement food hall." },
          { time:"19:00", type:"Transit", title:"Head to the hostel", desc:"Ride the rail from Changi straight to Telok Ayer.",
            route:{ from:"Changi Airport (CG2)", to:"Wink Capsule Hostel", lines:["EW","DT"], mode:"train", meta:"~40 min · change at Tanah Merah, then Bugis",
              fromCoord:[1.3592,103.9899], toCoord:[1.2810,103.8482] } },
          { time:"20:00", type:"Rest", title:"Check in & rest", desc:"Settle into Wink Capsule Hostel Downtown. Early night — big week ahead." }
        ]
      },
      {
        id:"d2", date:"2026-09-08", label:"Day 2", theme:"Marina Bay & Spectra",
        sub:"Skyline by day, light show by night",
        items:[
          { time:"08:30", type:"Food", title:"Breakfast at Amoy Street Food Centre", desc:"Two minutes from the hostel — kopi and kaya toast, or a proper economy rice breakfast." },
          { time:"09:30", type:"Attraction", title:"Merlion Park & the waterfront", desc:"Classic photo stop, then walk the promenade across the Helix Bridge toward Marina Bay Sands.",
            route:{ from:"Wink Capsule Hostel", to:"Merlion Park", lines:[], mode:"walk", meta:"~15 min walk along Boat Quay",
              fromCoord:[1.2810,103.8482], toCoord:[1.2868,103.8545] } },
          { time:"10:30", type:"Attraction", title:"ArtScience Museum", desc:"The lotus-shaped building next to MBS. Book timed tickets in advance for the current exhibition." },
          { time:"13:00", type:"Food", title:"Lunch at Lau Pa Sat", desc:"Historic hawker hall back near the hostel — satay street lights up after dark too.",
            route:{ from:"Marina Bay Sands", to:"Lau Pa Sat", lines:[], mode:"walk", meta:"~18 min walk, or 2 stops on DT from Bayfront",
              fromCoord:[1.2834,103.8607], toCoord:[1.2805,103.8503] } },
          { time:"15:00", type:"Rest", title:"Free time / Shoppes at Marina Bay Sands", desc:"Aircon break, optional Sands SkyPark observation deck if the group wants the view from above." },
          { time:"20:00", type:"Attraction", title:"Spectra — Light & Water Show", desc:"Free outdoor show at Event Plaza, MBS waterfront. Shows at 8pm & 9pm (an extra 10pm show Fri/Sat). Arrive ~20 min early for a clear spot.",
            route:{ from:"Wink Capsule Hostel", to:"Event Plaza, Marina Bay Sands", lines:["DT"], mode:"train", meta:"~10 min · Telok Ayer → Bayfront, 2 stops",
              fromCoord:[1.2810,103.8482], toCoord:[1.2836,103.8600] } }
        ]
      },
      {
        id:"d3", date:"2026-09-09", label:"Day 3", theme:"Sentosa & Universal Studios",
        sub:"Full theme-park day — midweek means shorter queues",
        items:[
          { time:"08:30", type:"Transit", title:"Head to HarbourFront", desc:"Gateway to Sentosa. Grab breakfast at VivoCity mall right above the station if you skip it at the hostel.",
            route:{ from:"Wink Capsule Hostel", to:"HarbourFront", lines:["DT","NE"], mode:"train", meta:"~15 min · Telok Ayer → Chinatown (change) → HarbourFront",
              fromCoord:[1.2810,103.8482], toCoord:[1.2653,103.8220] } },
          { time:"09:15", type:"Transit", title:"Cross to Sentosa", desc:"Sentosa Express monorail from VivoCity (fastest, cheapest) or the cable car from Mount Faber / HarbourFront for the scenic route." },
          { time:"10:00", type:"Attraction", title:"Universal Studios Singapore", desc:"Full day of rides and shows. Pre-book tickets and use the app for ride wait times — hit TRANSFORMERS and Jurassic Park Rapids Adventure early." },
          { time:"19:00", type:"Food", title:"Dinner at VivoCity", desc:"Big mall right at HarbourFront — easy last stop before the ride home." },
          { time:"20:30", type:"Transit", title:"Back to the hostel", desc:"Reverse of the morning route.",
            route:{ from:"HarbourFront", to:"Wink Capsule Hostel", lines:["NE","DT"], mode:"train", meta:"~15 min · change at Chinatown",
              fromCoord:[1.2653,103.8220], toCoord:[1.2810,103.8482] } }
        ]
      },
      {
        id:"d4", date:"2026-09-10", label:"Day 4", theme:"Gardens by the Bay",
        sub:"Cool conservatories by morning, Supertrees by night",
        items:[
          { time:"09:00", type:"Transit", title:"Head to Bayfront", desc:"Covered walkway links the station straight to the Gardens entrance.",
            route:{ from:"Wink Capsule Hostel", to:"Gardens by the Bay", lines:["DT"], mode:"train", meta:"~10 min · Telok Ayer → Bayfront, 2 stops",
              fromCoord:[1.2810,103.8482], toCoord:[1.2816,103.8636] } },
          { time:"09:30", type:"Attraction", title:"Flower Dome & Cloud Forest", desc:"Book timed entry ahead. Mornings are noticeably cooler and less crowded than afternoon." },
          { time:"12:30", type:"Food", title:"Lunch at Satay by the Bay", desc:"Open-air hawker spot right on the water, inside the Gardens." },
          { time:"14:00", type:"Attraction", title:"Supertree Grove & OCBC Skyway", desc:"Walk the grove at ground level; add the elevated Skyway walkway if the group wants the aerial view (paid, opens 9am)." },
          { time:"16:00", type:"Rest", title:"Shade break", desc:"Peak heat hours — find a bench under the Supertrees or head back for aircon before the evening show." },
          { time:"19:45", type:"Attraction", title:"Garden Rhapsody", desc:"Free light-and-sound show across the Supertrees, 15 minutes, back-to-back at 7:45pm and 8:45pm. Lie back on the lawn for the full 360° effect." }
        ]
      },
      {
        id:"d5", date:"2026-09-11", label:"Day 5", theme:"Kampong Glam & Night Safari",
        sub:"Shophouses and street art by day, jungle after dark",
        items:[
          { time:"10:00", type:"Attraction", title:"Kampong Glam", desc:"Sultan Mosque's golden dome, then wander Haji Lane's murals and indie shops.",
            route:{ from:"Wink Capsule Hostel", to:"Kampong Glam (Bugis)", lines:["DT"], mode:"train", meta:"~12 min · Telok Ayer → Bugis",
              fromCoord:[1.2810,103.8482], toCoord:[1.3025,103.8590] } },
          { time:"13:00", type:"Food", title:"Lunch on Arab Street", desc:"Middle Eastern and Turkish spots line the street — good group-sharing food." },
          { time:"15:30", type:"Rest", title:"Free time / rest at hostel", desc:"Cool off before the trip north — Night Safari doesn't get going until after dark anyway." },
          { time:"17:15", type:"Transit", title:"Head to Khatib", desc:"Ride north to the last stretch before the reserve.",
            route:{ from:"Wink Capsule Hostel", to:"Khatib MRT (NS14)", lines:["DT","NS"], mode:"train", meta:"~35 min · change at Newton",
              fromCoord:[1.2810,103.8482], toCoord:[1.4172,103.8329] } },
          { time:"18:00", type:"Transit", title:"Mandai Khatib Bus (M2)", desc:"Free-standing bus stop right outside Khatib Exit A. $2.50/pax, tap the same contactless card, runs every ~15 min to the reserve." },
          { time:"19:15", type:"Attraction", title:"Night Safari", desc:"Tram ride first to get oriented, then walk the Fishing Cat and Leopard trails on foot." },
          { time:"22:00", type:"Transit", title:"Back to the hostel", desc:"M2 shuttle to Khatib, then reverse the NS/DT route.",
            route:{ from:"Mandai Wildlife Reserve", to:"Wink Capsule Hostel", lines:["NS","DT"], mode:"train", meta:"~40 min total incl. shuttle",
              fromCoord:[1.4021,103.7897], toCoord:[1.2810,103.8482] } }
        ]
      },
      {
        id:"d6", date:"2026-09-12", label:"Day 6", theme:"Chinatown, Little India & Orchard",
        sub:"Saturday market energy — three neighbourhoods, one day",
        items:[
          { time:"09:00", type:"Attraction", title:"Chinatown", desc:"Buddha Tooth Relic Temple, the street market stalls, Sri Mariamman Temple — all walkable from the hostel.",
            route:{ from:"Wink Capsule Hostel", to:"Chinatown", lines:["DT"], mode:"walk", meta:"~12 min walk, or 1 stop on DT",
              fromCoord:[1.2810,103.8482], toCoord:[1.2825,103.8437] } },
          { time:"12:00", type:"Food", title:"Lunch at Maxwell Food Centre", desc:"Tian Tian or any of the queue-worthy chicken rice stalls — split a few plates across the group." },
          { time:"14:00", type:"Attraction", title:"Little India", desc:"Tekka Centre for spices and fabric, Sri Veeramakaliamman Temple, Mustafa Centre for round-the-clock shopping.",
            route:{ from:"Chinatown", to:"Little India", lines:["NE"], mode:"train", meta:"~10 min · Chinatown → Clarke Quay → Dhoby Ghaut → Little India",
              fromCoord:[1.2825,103.8437], toCoord:[1.3067,103.8517] } },
          { time:"17:30", type:"Rest", title:"Orchard Road stroll", desc:"ION Orchard and Wisma Atria for a last bit of aircon shopping, dessert stop optional.",
            route:{ from:"Little India", to:"Orchard", lines:["NE","NS"], mode:"train", meta:"~12 min · change at Dhoby Ghaut",
              fromCoord:[1.3067,103.8517], toCoord:[1.3040,103.8318] } },
          { time:"19:30", type:"Food", title:"Dinner, then back to base", desc:"Wind down — last full day tomorrow morning.",
            route:{ from:"Orchard", to:"Wink Capsule Hostel", lines:["NS","DT"], mode:"train", meta:"~20 min · change at Newton",
              fromCoord:[1.3040,103.8318], toCoord:[1.2810,103.8482] } }
        ]
      },
      {
        id:"d7", date:"2026-09-13", label:"Day 7", theme:"Departure",
        sub:"Pack up, one last look, safe travels",
        items:[
          { time:"08:00", type:"Rest", title:"Check out", desc:"Settle up, double-check the capsule lockers for stray chargers." },
          { time:"09:00", type:"Attraction", title:"Last stop: Jewel Changi (optional)", desc:"If flight time allows, one more pass by the Rain Vortex before check-in." },
          { time:"10:30", type:"Transit", title:"Head to Changi Airport", desc:"Build in buffer time — this is the same route as arrival day, in reverse.",
            route:{ from:"Wink Capsule Hostel", to:"Changi Airport", lines:["DT","EW"], mode:"train", meta:"~40 min · change at Bugis, then Tanah Merah",
              fromCoord:[1.2810,103.8482], toCoord:[1.3644,103.9915] } },
          { time:"12:00", type:"Rest", title:"Security & boarding", desc:"Safe travels home." }
        ]
      }
    ]
  };
}

/* ---------------------------------------------------------
   STATE
   --------------------------------------------------------- */
let STATE = loadState();
let activeDayId = pickInitialDay();
let editMode = false;

function loadState(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(raw) return JSON.parse(raw);
  }catch(e){ /* fall through to default */ }
  return defaultTrip();
}
function saveState(){
  try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE)); }catch(e){}
}
function resetState(){
  localStorage.removeItem(STORAGE_KEY);
  STATE = defaultTrip();
  activeDayId = pickInitialDay();
  renderAll();
  toast("Itinerary reset to default");
}

function pickInitialDay(){
  const today = new Date();
  const iso = today.toISOString().slice(0,10);
  const days = (STATE && STATE.days) || defaultTrip().days;
  const match = days.find(d => d.date === iso);
  return (match || days[0]).id;
}

/* ---------------------------------------------------------
   HELPERS
   --------------------------------------------------------- */
function el(tag, cls, html){
  const e = document.createElement(tag);
  if(cls) e.className = cls;
  if(html !== undefined) e.innerHTML = html;
  return e;
}
function toast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("is-visible");
  clearTimeout(toast._tm);
  toast._tm = setTimeout(()=>t.classList.remove("is-visible"), 1800);
}
function weekdayShort(dateStr){
  return new Date(dateStr+"T12:00:00").toLocaleDateString("en-US",{weekday:"short"}).toUpperCase();
}
function dayNum(dateStr){
  return new Date(dateStr+"T12:00:00").getDate();
}
function gmapsLink(fromCoord, toCoord, mode){
  const base = "https://www.google.com/maps/dir/?api=1";
  const dest = `&destination=${toCoord[0]},${toCoord[1]}`;
  const orig = fromCoord ? `&origin=${fromCoord[0]},${fromCoord[1]}` : "";
  const travel = `&travelmode=${mode === "train" ? "transit" : "walking"}`;
  return base + orig + dest + travel;
}
function gmapsDestLink(coord){
  return `https://www.google.com/maps/search/?api=1&query=${coord[0]},${coord[1]}`;
}

/* ---------------------------------------------------------
   RENDER: DAY RAIL
   --------------------------------------------------------- */
function renderDayRail(){
  const rail = document.getElementById("dayRail");
  rail.innerHTML = "";
  const todayIso = new Date().toISOString().slice(0,10);
  STATE.days.forEach(day => {
    const pill = el("button","day-pill" + (day.id===activeDayId ? " is-active":"") + (day.date===todayIso ? " is-today":""));
    pill.innerHTML = `<span class="pill-day">${weekdayShort(day.date)}</span><span class="pill-date">${dayNum(day.date)}</span>`;
    pill.addEventListener("click", ()=>{ activeDayId = day.id; renderAll(); document.getElementById("dayContent").scrollIntoView({behavior:"smooth",block:"start"}); });
    rail.appendChild(pill);
  });
}

/* ---------------------------------------------------------
   RENDER: DAY CONTENT
   --------------------------------------------------------- */
function typeIcon(type){
  const map = {
    Arrival:"🛬", Attraction:"📍", Food:"🍜", Transit:"🚇", Rest:"🛌"
  };
  return map[type] || "•";
}

function renderDayContent(){
  const wrap = document.getElementById("dayContent");
  wrap.innerHTML = "";
  const day = STATE.days.find(d=>d.id===activeDayId);
  if(!day) return;

  const themeCard = el("div","day-theme");
  themeCard.innerHTML = `
    <div class="theme-num">${day.label.replace("Day ","")}</div>
    <div class="theme-text">
      <h2 ${editMode ? 'contenteditable="true" data-field="theme"' : ""}>${day.theme}</h2>
      <p ${editMode ? 'contenteditable="true" data-field="sub"' : ""}>${day.sub || ""}</p>
    </div>`;
  if(editMode){
    themeCard.querySelector('[data-field="theme"]').addEventListener("blur", e=>{ day.theme = e.target.textContent.trim(); saveState(); });
    themeCard.querySelector('[data-field="sub"]').addEventListener("blur", e=>{ day.sub = e.target.textContent.trim(); saveState(); });
  }
  wrap.appendChild(themeCard);

  day.items.forEach((item, idx) => wrap.appendChild(renderActivity(item, day, idx)));

  document.getElementById("addActivityBtn").hidden = !editMode;
}

function renderActivity(item, day, idx){
  const card = el("div","activity");

  const head = el("div","activity-head");
  head.innerHTML = `
    <div class="activity-time">${item.time}</div>
    <div class="activity-main">
      <div class="activity-type">${typeIcon(item.type)} ${item.type}</div>
      <div class="activity-title">${item.title}</div>
    </div>
    <svg class="activity-chevron" viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M7 10l5 5 5-5z"/></svg>`;
  head.addEventListener("click", (e)=>{
    if(e.target.closest("[contenteditable], input, select, button, a")) return;
    card.classList.toggle("is-open");
  });
  card.appendChild(head);

  const body = el("div","activity-body");
  const desc = el("p","activity-desc", item.desc || "");
  body.appendChild(desc);

  if(item.route){
    body.appendChild(renderRouteChip(item.route));
  }
  card.appendChild(body);

  if(editMode){
    card.classList.add("is-open");
    // make fields editable in place
    const titleEl = head.querySelector(".activity-title");
    titleEl.setAttribute("contenteditable","true");
    titleEl.addEventListener("blur", e=>{ item.title = e.target.textContent.trim(); saveState(); });
    desc.setAttribute("contenteditable","true");
    desc.addEventListener("blur", e=>{ item.desc = e.target.textContent.trim(); saveState(); });

    const timeEl = head.querySelector(".activity-time");
    timeEl.setAttribute("contenteditable","true");
    timeEl.addEventListener("blur", e=>{ item.time = e.target.textContent.trim(); saveState(); renderDayContent(); });

    const editRow = el("div","activity-edit-row");
    const delBtn = el("button","btn btn-danger btn-sm","Delete activity");
    delBtn.addEventListener("click", ()=>{
      day.items.splice(idx,1);
      saveState();
      renderDayContent();
      toast("Activity removed");
    });
    editRow.appendChild(delBtn);
    card.appendChild(editRow);
  }

  return card;
}

function renderRouteChip(route){
  const chip = el("div","route-chip");
  const badges = (route.lines||[]).map(code=>{
    const line = LINES[code];
    const color = line ? line.color : "var(--ink-soft)";
    return `<span class="line-badge" style="background:${color}">${code}</span>`;
  }).join("");

  chip.innerHTML = `
    <div class="route-line">
      <span class="route-place">${route.from}</span>
      <span class="route-arrow">→</span>
      <span class="route-place">${route.to}</span>
    </div>
    <div class="route-line">${badges || '<span class="rule-tag walk">Walk</span>'}</div>
    <div class="route-meta">${route.meta || ""}</div>
    <div class="route-actions"></div>`;

  const actions = chip.querySelector(".route-actions");
  if(route.mode === "walk"){
    const a = el("a","btn btn-primary","Walk this route");
    a.href = gmapsLink(route.fromCoord, route.toCoord, "walk");
    a.target = "_blank"; a.rel = "noopener";
    actions.appendChild(a);
  } else {
    const walkA = el("a","btn btn-secondary","Walk instead");
    walkA.href = gmapsLink(route.fromCoord, route.toCoord, "walk");
    walkA.target = "_blank"; walkA.rel = "noopener";
    const trainA = el("a","btn btn-primary","Open transit route");
    trainA.href = gmapsLink(route.fromCoord, route.toCoord, "train");
    trainA.target = "_blank"; trainA.rel = "noopener";
    actions.appendChild(walkA);
    actions.appendChild(trainA);
  }
  return chip;
}

/* ---------------------------------------------------------
   RENDER: TRANSIT TAB — line legend
   --------------------------------------------------------- */
function renderLineLegend(){
  const wrap = document.getElementById("lineLegend");
  wrap.innerHTML = "";
  Object.keys(LINES).forEach(code=>{
    const line = LINES[code];
    const item = el("div","line-item");
    item.innerHTML = `<span class="line-dot" style="background:${line.color}"></span>
      <span class="line-item-name">${line.name}</span>
      <span class="line-item-code">${code}</span>`;
    const stations = el("div","line-stations", line.stations);
    item.addEventListener("click", ()=> item.classList.toggle("is-open"));
    wrap.appendChild(item);
    wrap.appendChild(stations);
  });
}

/* ---------------------------------------------------------
   RENDER: INFO TAB
   --------------------------------------------------------- */
function renderCrew(){
  const wrap = document.getElementById("crewList");
  wrap.innerHTML = "";
  STATE.crew.forEach(name=>{
    const chip = el("div","crew-chip");
    chip.innerHTML = `<span class="crew-avatar">${name.slice(0,2).toUpperCase()}</span>${name}`;
    wrap.appendChild(chip);
  });
}
function renderHostelLink(){
  const link = document.getElementById("hostelMapLink");
  link.href = gmapsDestLink(STATE.hostel.coord);
}

/* ---------------------------------------------------------
   HEADER STRIP — countdown
   --------------------------------------------------------- */
function renderHeaderStrip(){
  const strip = document.getElementById("countdownText");
  const days = STATE.days;
  const start = new Date(days[0].date+"T00:00:00");
  const end = new Date(days[days.length-1].date+"T23:59:59");
  const now = new Date();

  if(now < start){
    const diff = Math.ceil((start-now)/86400000);
    strip.textContent = `${diff} day${diff===1?"":"s"} to touchdown · Wink Capsule Hostel · Telok Ayer (DT2)`;
  } else if(now >= start && now <= end){
    const dayIdx = days.findIndex(d=>d.date === now.toISOString().slice(0,10));
    strip.textContent = dayIdx > -1
      ? `You're in Singapore — Day ${dayIdx+1} of ${days.length}`
      : `You're in Singapore right now`;
  } else {
    strip.textContent = `Trip complete · Wink Capsule Hostel · Telok Ayer (DT2)`;
  }
}

/* ---------------------------------------------------------
   MODAL
   --------------------------------------------------------- */
function openModal(id){ document.getElementById(id).hidden = false; }
function closeModal(modalEl){ modalEl.hidden = true; }

/* ---------------------------------------------------------
   TAB SWITCHING
   --------------------------------------------------------- */
function showTab(name){
  document.querySelectorAll(".tab-panel").forEach(p=>{
    p.hidden = p.dataset.tab !== name;
  });
  document.querySelectorAll(".nav-btn").forEach(b=>{
    b.classList.toggle("is-active", b.dataset.tab === name);
  });
  window.scrollTo({top:0, behavior:"instant" in window ? "instant" : "auto"});
}

/* ---------------------------------------------------------
   ADD ACTIVITY
   --------------------------------------------------------- */
function addActivity(){
  const day = STATE.days.find(d=>d.id===activeDayId);
  day.items.push({ time:"12:00", type:"Attraction", title:"New activity", desc:"Tap to edit this." });
  saveState();
  renderDayContent();
  toast("Activity added — tap to edit");
}

/* ---------------------------------------------------------
   WIRE UP
   --------------------------------------------------------- */
function renderAll(){
  renderHeaderStrip();
  renderDayRail();
  renderDayContent();
  renderLineLegend();
  renderCrew();
  renderHostelLink();
}

function init(){
  renderAll();

  // bottom nav
  document.querySelectorAll(".nav-btn").forEach(btn=>{
    btn.addEventListener("click", ()=> showTab(btn.dataset.tab));
  });

  // edit toggle
  const editBtn = document.getElementById("editToggle");
  editBtn.addEventListener("click", ()=>{
    editMode = !editMode;
    editBtn.setAttribute("aria-pressed", String(editMode));
    editBtn.querySelector(".icon-btn-label").textContent = editMode ? "Done" : "Edit";
    renderDayContent();
    if(editMode) toast("Edit mode on — tap text to change it");
  });

  // add activity FAB
  document.getElementById("addActivityBtn").addEventListener("click", addActivity);

  // reset
  document.getElementById("resetBtn").addEventListener("click", ()=>{
    if(confirm("Reset the itinerary back to the original plan? Your edits will be lost.")){
      resetState();
    }
  });

  // map modal
  document.getElementById("openMapBtn").addEventListener("click", ()=> openModal("mapModal"));
  document.querySelectorAll("[data-close]").forEach(btn=>{
    btn.addEventListener("click", (e)=> closeModal(e.target.closest(".modal")));
  });
}

document.addEventListener("DOMContentLoaded", init);
})();
