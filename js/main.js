// 共用導覽列、手機選單和全站搜尋
(() => {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    if (footer) footer.innerHTML = `
        <div class="site-footer">
            <p>F1 Racing Hub | Formula 1 資訊站</p>
            <p>2026 網頁前端程式設計專題</p>
            <p>製作者：韓佳憪</p>
            <p>本網站僅供學術與教育用途，非 F1 官方網站。</p>
        </div>`;
    if (!header) return;

    const pages = [
        ["races", "賽程與成績", "Schedule & Results"],
        ["drivers", "車手與車隊", "Drivers & Teams"],
        ["standings", "積分排行榜", "Standings"],
        ["history", "歷史紀錄", "History"],
        ["knowledge", "F1 知識庫", "F1 Guide"]
    ];
    const current = location.pathname.split("/").pop() || "index.html";
    const active = current === "driver-profile.html" ? "drivers.html" : current;

    // 搜尋樣式獨立命名，避免影響其他頁面
    header.innerHTML = `
        <style>
        #hub-open{background:transparent;color:white;border:1px solid #555;border-radius:50%;width:38px;height:38px;flex:none;cursor:pointer;display:grid;place-items:center;padding:0}
        #hub-open:hover,#hub-open:focus-visible{border-color:#ff3028;background:#b60900}
        #hub-dialog{box-sizing:border-box;margin:10vh auto auto;width:min(620px,94vw);max-height:80vh;background:#141416;color:white;border:1px solid #444;border-top:3px solid #e10600;border-radius:12px;padding:18px;overflow:auto}
        #hub-dialog::backdrop{background:#000b}
        #hub-dialog .hub-row{display:flex;align-items:center;gap:12px}
        #hub-dialog label{font-weight:bold;font-size:20px}
        #hub-close{margin-left:auto;color:white;background:transparent;border:0;cursor:pointer;font-size:26px;padding:4px 9px}
        #hub-query{box-sizing:border-box;width:100%;margin:14px 0;padding:14px;background:#222226;color:white;font-size:16px;border:1px solid #777;border-radius:6px}
        #hub-query:focus{outline:2px solid #ef3026}
        #hub-status{font-size:14px;color:#ccc;margin:0 0 8px}
        #hub-results a{display:block;padding:13px 8px;color:white;border-top:1px solid #393939;text-decoration:none;overflow-wrap:anywhere}
        #hub-results a:hover,#hub-results a:focus-visible{background:#382022}
        #hub-results small{color:#ff817b;margin-right:12px}
        @media(max-width:600px){#hub-open{width:32px;height:32px}#site-header .navbar{column-gap:8px}#site-header .brand{min-width:0}}
        </style>
        <nav class="navbar">
            <a href="index.html" class="brand">
                <img src="images/logo.png" alt="F1 Logo" class="brand-logo">
                <div class="brand-text"><strong>F1 賽事資訊網站</strong><small>F1 Racing Hub</small></div>
            </a>
            <button class="menu-toggle" id="menu-toggle" type="button" aria-label="導覽選單" aria-expanded="false" aria-controls="nav-links">☰</button>
            <div class="nav-links" id="nav-links">
                ${pages.map(([id,zh,en]) => `
                    <a href="${id}.html" class="${active === id+'.html' ? 'active' : ''}">
                        <span class="nav-zh">${zh}</span>
                        <span class="nav-en">${en}</span>
                    </a>`).join("")}
            </div>
            <button id="hub-open" type="button" aria-label="全站搜尋" aria-haspopup="dialog">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg>
            </button>
        </nav>
        <dialog id="hub-dialog" aria-labelledby="hub-label">
            <div class="hub-row"><label id="hub-label" for="hub-query">全站搜尋</label>
            <button id="hub-close" type="button" aria-label="關閉搜尋">×</button></div>
            <input id="hub-query" type="search" placeholder="輸入車手、車隊、賽季、賽道或規則" autofocus>
            <p id="hub-status" role="status"></p>
            <div id="hub-results"></div>
        </dialog>`;

    const get = id => document.getElementById(id);
    const menu = get("menu-toggle");
    const links = get("nav-links");
    menu.onclick = () => menu.setAttribute("aria-expanded", links.classList.toggle("open"));

    const dialog = get("hub-dialog");
    const query = get("hub-query");
    const results = get("hub-results");
    const status = get("hub-status");
    const entries = [];
    const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[\s・·-]/g,"");
    function add(type,title,url,keywords="") {
        entries.push({type,title,url,words:normalize(title+" "+keywords)});
    }
    for (const [id,zh,en] of pages) add("頁面",zh,id+".html",en);
    add("紀錄","歷屆世界冠軍","history.html","世界冠軍 歷史 champion");
    for (const topic of ["輪胎","旗號","賽車構造","積分規則","排位賽","進站換胎"]) {
        add("知識庫",topic,"knowledge.html",topic==="輪胎" ? "tyre tire" : "");
    }

    // 第一次開啟搜尋時才讀取資料，個別檔案失敗不影響其他結果
    let started = false;
    let loading = false;
    const failed = [];
    async function read(file) {
        try {
            const response = await fetch("data/"+file+".json");
            if (!response.ok) throw new Error(file);
            return await response.json();
        } catch (error) {
            failed.push(file);
            return null;
        }
    }
    async function load() {
        loading = true;
        const [teams,drivers,profiles,races,history,guide] = await Promise.all(
            ["teams","drivers","driver-profiles","races","history","knowledge"].map(read)
        );
        const teamNames = {};
        for (const t of teams || []) {
            const title = t.name_zh+" · "+t.name_en;
            teamNames[t.id] = title;
            add("車隊",title,"drivers.html?team="+encodeURIComponent(t.id),t.id+" "+t.principal);
        }
        for (const d of drivers || []) {
            const p = profiles?.drivers?.find(p => p.id === d.id);
            const title = d.name_zh+" · "+d.name_en;
            add("車手",title,"driver-profile.html?id="+encodeURIComponent(d.id),
                [p?.chineseName,p?.nicknames?.join(" "),d.country,d.country_code,d.number ?? p?.number,d.team,teamNames[d.team]].join(" "));
        }
        for (const s of races || []) {
            add("賽季",s.season+" 年賽程與成績","races.html?season="+s.season);
            add("積分",s.season+" 年積分排行榜","standings.html?season="+s.season);
            for (const r of s.races) {
                add("大獎賽",s.season+" 年 "+r.name_zh+" · "+r.name_en,
                    "races.html?season="+s.season+"&round="+r.round,r.circuit_zh+" "+r.circuit_en);
            }
        }
        for (const r of history?.records || []) add("紀錄",r.title_zh,"history.html",r.title_en+" "+r.holder);
        for (const c of history?.champions || []) add("世界冠軍",c.year+" 年 · "+c.driver,"history.html",c.team+" 世界冠軍");
        // 從知識庫辨識有標題的章節
        function topics(obj) {
            if (!obj || typeof obj !== "object") return;
            const title = obj.title_zh || obj.title;
            if (typeof title === "string") add("知識庫",title,"knowledge.html",obj.title_en || "");
            Object.values(obj).forEach(topics);
        }
        topics(guide);
        loading = false;
        search();
    }
    function search() {
        results.replaceChildren();
        const keyword = normalize(query.value);
        const matches = entries.filter(e => keyword ? e.words.includes(keyword) : e.type==="頁面");
        matches.sort((a,b) => Number(normalize(b.title).startsWith(keyword))-Number(normalize(a.title).startsWith(keyword)));
        status.textContent = loading ? "正在載入搜尋資料…" : keyword ?
            (matches.length ? "找到 "+matches.length+" 筆結果" : "找不到符合的資料，請換個關鍵字。") : "快速前往";
        if (failed.length) status.textContent += "（部分資料未載入："+failed.join("、")+"）";
        for (const item of matches) {
            const link = document.createElement("a");
            link.href = item.url;
            const label = document.createElement("small");
            label.textContent = item.type;
            link.append(label,item.title);
            results.appendChild(link);
        }
    }
    get("hub-open").onclick = () => {
        links.classList.remove("open");
        menu.setAttribute("aria-expanded","false");
        dialog.showModal();
        query.focus();
        query.select();
        if (!started) {
            started = true;
            load().catch(error => {
                loading = false;
                failed.push("資料格式異常");
                console.error(error);
                search();
            });
        }
        search();
    };
    get("hub-close").onclick = () => dialog.close();
    query.oninput = search;
    query.onkeydown = event => {
        if (event.key==="Enter" && !event.isComposing && !loading) results.querySelector("a")?.click();
    };

    // 等待各頁的 JSON 完成載入，再選取對應內容
    const params = new URLSearchParams(location.search);
    const year = params.get("season");
    const round = params.get("round");
    const team = params.get("team");
    function reveal(item) {
        if (item.tagName==="DETAILS") item.open = true;
        item.scrollIntoView({block:"center"});
    }
    function locate() {
        if (current==="drivers.html" && team) {
            const item = [...document.querySelectorAll(".team-item")].find(el =>
                el.querySelector(".team-logo")?.getAttribute("src")?.split("/").pop().split(".")[0]===team);
            if (!item) return false;
            reveal(item);
        }
        if (year && (current==="races.html" || current==="standings.html")) {
            if (current==="races.html" && !document.querySelector(".race-item")) return false;
            const button = [...document.querySelectorAll("main button")].find(b =>
                b.dataset.year===year || b.textContent.trim().startsWith(year));
            if (!button) return false;
            if (!button.classList.contains("active")) button.click();
            if (round) {
                const item = [...document.querySelectorAll(".race-item")].find(el =>
                    el.querySelector(".round-badge")?.textContent.trim()==="R"+round);
                if (!item) return false;
                document.querySelectorAll(".race-item").forEach(el => el.open = el===item);
                reveal(item);
            }
        }
        return true;
    }
    if (year || team) {
        let attempts = 0;
        const timer = setInterval(() => {
            if (locate() || ++attempts >= 80) clearInterval(timer);
        },150);
    }
})();
