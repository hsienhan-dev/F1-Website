// 賽程與成績：只下載一次 JSON，之後在瀏覽器內篩選。
const seasonButtons = document.getElementById("season-buttons") ;
const raceList = document.getElementById("race-list") ;
                                                                                 
                                                                             
                                                                                
                                                             
                                            
                                   
let raceData           = [];
let selectedYear = 2026;

// 將篩選列放在年份按鈕下方
seasonButtons.insertAdjacentHTML("afterend", `
<style>
#race-tools{margin:18px 0;background:#101013;border:1px solid #38383c;border-radius:12px;padding:18px;color:white}
#race-tools .rf-grid{display:grid;grid-template-columns:2fr 1.4fr 1fr 1fr auto;gap:12px;align-items:end}
#race-tools label{display:grid;gap:8px;font-size:14px;min-width:0}
#race-tools :is(input,select,button){box-sizing:border-box;min-width:0;width:100%;height:44px;padding:0 12px;border-radius:6px;background:#202024;color:white;border:1px solid #48484e;font-size:16px;color-scheme:dark}
#race-tools button{background:#da100b;border:0;font-weight:bold;cursor:pointer}
#race-tools button:hover{background:#ac0804}
#race-tools :focus-visible{outline:2px solid #ff6565;outline-offset:2px}
#rf-count{display:block;margin-top:12px;color:#ccc;font-size:14px}
@media(max-width:950px){#race-tools .rf-grid{grid-template-columns:1fr 1fr}#race-tools label:first-child{grid-column:1/-1}}
@media(max-width:540px){#race-tools .rf-grid{grid-template-columns:1fr}}
#season-buttons{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(135px,100%),1fr));gap:8px}
#season-buttons .season-btn{width:100%;min-width:0}
.rf-year{color:#ff8982;font-weight:bold;font-size:14px;display:block;margin-bottom:3px}
</style>
<section id="race-tools" aria-label="篩選賽事" hidden>
 <p style="margin:0 0 12px;color:#ddd;font-size:14px">輸入站名會搜尋所有年度。選擇車手後，可按上方年份縮小範圍。</p>
 <div class="rf-grid">
  <label>跨年查站<input id="rf-key" type="search" placeholder="大獎賽、國家或賽道"></label>
  <label>登上頒獎台的車手<select id="rf-driver"></select></label>
  <label>正賽名次<select id="rf-position">
   <option value="">前三名</option><option value="1">冠軍</option>
   <option value="2">亞軍</option><option value="3">季軍</option>
  </select></label>
  <label>時間排序<select id="rf-order">
   <option value="desc">由新到舊</option><option value="asc">由舊到新</option>
  </select></label>
  <button type="button" id="rf-clear">清除篩選</button>
 </div>
 <output id="rf-count" aria-live="polite"></output>
</section>`);

const keyword = document.getElementById("rf-key")                    ;
const driverSelect = document.getElementById("rf-driver")                     ;
const positionSelect = document.getElementById("rf-position")                     ;
const orderSelect = document.getElementById("rf-order")                     ;
const countLabel = document.getElementById("rf-count") ;

function normalizeRaceText(value        ) {
    return String(value ?? "").toLowerCase().normalize("NFD")
        .replace(/[\u0300-\u036f]/g,"").replace(/[\s-]/g,"").replaceAll("臺","台");
}

// 車手與名次必須符合「同一筆」頒獎台資料
function filterRaces(rows         , text       , name       , position       , order       ) {
    const key = normalizeRaceText(text);
    return rows.filter(race => {
        const fields = [race.name_zh, race.name_en, race.country, race.country_zh,
            race.country_en, race.flag, race.circuit_zh, race.circuit_en];
        if (!fields.some(field => normalizeRaceText(field).includes(key))) return false;
        if (!name && !position) return true;
        return (race.podium || []).some(driver =>
            (!name || driver.name === name) &&
            (!position || Number(driver.position) === Number(position))
        );
    }).sort((a,b) => order === "asc" ? a.year-b.year || a.round-b.round : b.year-a.year || b.round-a.round);
}

// 0 代表全部年度。輸入站名時先跨年，選車手時沿用目前年度。
function showSeason(year       , round             = null) {
    selectedYear = year;
    const label = year ? year+" 年" : "2021–2026 年";
    document.getElementById("season-title") .textContent = label+"賽程與成績";
    document.getElementById("season-subtitle") .textContent = (year || "2021–2026")+" Schedule & Results";
    seasonButtons.querySelectorAll                   ("button").forEach(button => {
        button.classList.toggle("active", Number(button.dataset.year) === year);
    });
    renderRaces(round);
}

function renderRaces(round             = null) {
    const rows          = [];
    for (const season of raceData) {
        const year = Number(season.season);
        if (year<2021 || year>2026 || (selectedYear && year!==selectedYear)) continue;
        for (const race of season.races) rows.push({...race,year});
    }
    const base = filterRaces(rows,keyword.value,"","",orderSelect.value);
    const name = driverSelect.value;
    const names = new Set        ();
    for (const race of base) {
        for (const driver of race.podium || []) names.add(driver.name);
    }
    // 切換年份時保留指定車手，即使該年沒有登台也能顯示 0 場
    if (name) names.add(name);
    driverSelect.replaceChildren(new Option("全部車手",""));
    for (const n of [...names].sort()) driverSelect.add(new Option(n,n));
    driverSelect.value = name;
    positionSelect.disabled = !name;
    if (!name) positionSelect.value = "";
    const races = filterRaces(base,"",name,positionSelect.value,orderSelect.value);
    let summary = (selectedYear || "2021–2026")+" · 顯示 "+races.length+" 站";
    if (name) {
        const totals = [1,2,3].map(place => base.filter(race =>
            race.podium?.some(d => d.name === name && Number(d.position) === place)
        ).length);
        summary += " ｜ "+name+"（不限名次）冠軍 "+totals[0]+" · 亞軍 "+totals[1]+
            " · 季軍 "+totals[2]+" · 共登台 "+(totals[0]+totals[1]+totals[2])+" 次";
    }
    countLabel.textContent = summary;
    if (!races.length) {
        raceList.innerHTML = '<p class="race-message">'+
            (rows.length ? "查無符合條件的賽事，請調整或清除篩選。" : "此年度資料整理中。")+'</p>';
        return;
    }
    const expanded = races.find(r => String(r.round) === round) ||
        races.find(r => r.podium?.length);
    raceList.innerHTML = races.map(race => `
        <details class="race-item" ${race === expanded ? "open" : ""}>
            <summary class="race-summary">
                <div class="race-round"><span class="round-badge">R${race.round}</span></div>
                <div class="race-name">
                    <img class="race-flag" src="images/flags/${race.flag}.png" alt="${race.name_zh}" onerror="this.hidden=true">
                    <div><span class="rf-year">${race.year} 年</span><strong>${race.name_zh}</strong><small>${race.name_en}</small></div>
                </div>
                <div>${race.date}</div>
                <div>${race.circuit_zh}<small>${race.circuit_en}</small></div>
            </summary>
            ${createRaceDetails(race)}
        </details>`).join("");
}

function createRaceDetails(race       ) {
    if (!race.podium?.length) return '<p class="race-message">暫無比賽成績。</p>';
    return `
        <div class="race-expanded">
            <div class="circuit-picture">
                <img src="${race.image}" alt="${race.circuit_en}" onerror="this.hidden=true">
                <div class="circuit-caption">${race.name_en}</div>
            </div>
            <div>
                <h3 class="podium-title">R${race.round}　${race.name_zh}　前三名成績</h3>
                <div class="podium-grid">
                    ${race.podium.map(driver => `
                        <div class="podium-card place-${driver.position}">
                            <div class="podium-position">${driver.position}</div>
                            <img src="${driver.image}" alt="${driver.name}" onerror="this.hidden=true">
                            <h3>${driver.name}</h3><p>${driver.team}</p>
                        </div>`).join("")}
                </div>
            </div>
        </div>`;
}

keyword.addEventListener("input", () => showSeason(0));
for (const select of [driverSelect,positionSelect,orderSelect]) {
    select.addEventListener("change", () => renderRaces());
}
document.getElementById("rf-clear") .onclick = () => {
    keyword.value = driverSelect.value = positionSelect.value = "";
    orderSelect.value = "desc";
    renderRaces();
};

fetch("data/races.json")
    .then(response => {
        if (!response.ok) throw new Error("無法讀取資料");
        return response.json();
    })
    .then(data => {
        raceData = data;
        for (const year of [0,2026,2025,2024,2023,2022,2021]) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "season-btn";
            button.textContent = year ? year+" 賽季" : "全部年度";
            button.dataset.year = year;
            button.onclick = () => showSeason(year);
            seasonButtons.appendChild(button);
        }
        const params = new URLSearchParams(location.search);
        const year = Number(params.get("season"));
        showSeason(Number.isInteger(year) && year>=2021 && year<=2026 ? year : 2026,
            params.get("round"));
        document.getElementById("race-tools") .hidden = false;
    })
    .catch(error => {
        raceList.textContent = "無法載入賽程，請檢查 data/races.json 並使用 Live Server 預覽。";
        console.error(error);
    });
