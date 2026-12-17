// 積分頁共用同一份 JSON，切換模式不需重新下載
document.addEventListener("DOMContentLoaded", async () => {
    const get = id => document.getElementById(id);
    const buttons = get("standings-season-buttons");
    const teams = get("constructors-list");
    const drivers = get("drivers-standings-list");
    const layout = document.querySelector(".standings-layout");

    // 用車隊代號或名稱找代表色，歷年色彩僅作識別用
    function teamColor(name) {
        const key = String(name).toLowerCase().replace(/[^a-z0-9一-鿿]/g, "");
        const colors = [
            [/mclaren|麥拉倫|麥拉侖/,"#ff8700"],
            [/racingbulls|visacashapp|^rb$|^rbhonda|小紅牛/,"#779bff"],
            [/alphatauri|艾法托利/,"#9dc5df"],
            [/redbull|紅牛/,"#3975ff"],
            [/mercedes|梅賽德斯|賓士/,"#27e1c5"],
            [/ferrari|法拉利/,"#ff3947"],
            [/astonmartin|馬丁/,"#00b58b"],
            [/alpine|阿爾派/,"#ff90c6"],
            [/williams|威廉斯/,"#39baff"],
            [/haas|哈斯/,"#d2d6db"],
            [/alfaromeo|羅密歐/,"#d24767"],
            [/sauber|kick|stake|索伯/,"#5cdd54"],
            [/audi|奧迪/,"#ff6142"],
            [/cadillac|凱迪拉克/,"#d9bd88"]
        ];
        const match = colors.find(pair => pair[0].test(key));
        return match ? match[1] : "#a6aab5";
    }

    // 樣式限於積分頁，沿用原來的左右兩欄
    const style = document.createElement("style");
    style.textContent = `
    .pts-switch{display:flex;justify-content:center;gap:5px;margin:20px auto;padding:5px;width:fit-content;background:#17171b;border:1px solid #39393f;border-radius:10px}
    .pts-switch button{font:inherit;font-weight:700;color:#ccc;background:transparent;border:0;padding:10px 20px;border-radius:6px;cursor:pointer}
    .pts-switch button[aria-pressed=true]{background:#d90c08;color:white}
    .pts-switch button:focus-visible{outline:2px solid white}
    .standings-layout.pts-mode table,.standings-layout.pts-mode .standings-note,.pts-chart[hidden]{display:none!important}
    .pts-chart{padding:0 clamp(10px,2vw,24px) 18px;color:#fff}
    .pts-chart p{font-size:14px;color:#c2c2c8;margin:10px 0}
    .pts-line{padding:13px 0;border-bottom:1px solid #303036}
    .pts-label{display:flex;align-items:baseline;gap:10px;font-size:16px;font-weight:600}
    .pts-label span{color:#aaa;font-size:14px;min-width:2ch}
    .pts-label strong{margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
    .pts-track{height:10px;background:#303037;border-radius:3px;overflow:hidden;margin-top:9px}
    .pts-track div{height:100%;border-radius:3px}
    @media(max-width:760px){.standings-layout.pts-mode{display:block}.pts-mode .standings-panel{min-width:0;width:100%;box-sizing:border-box;margin-bottom:18px}.pts-switch button{font-size:14px;padding:10px 14px}.pts-label{font-size:14px}}
    `;
    document.head.appendChild(style);

    const controls = document.createElement("div");
    controls.className = "pts-switch";
    controls.innerHTML = `
        <button type="button" aria-pressed="true">排行榜模式</button>
        <button type="button" aria-pressed="false">圖表模式</button>`;
    layout.before(controls);
    const [tableButton, chartButton] = controls.children;

    function addChart(body) {
        const chart = document.createElement("div");
        chart.className = "pts-chart";
        chart.hidden = true;
        body.closest("table").after(chart);
        return chart;
    }
    const teamChart = addChart(teams);
    const driverChart = addChart(drivers);

    function setMode(isChart) {
        layout.classList.toggle("pts-mode", isChart);
        teamChart.hidden = driverChart.hidden = !isChart;
        tableButton.setAttribute("aria-pressed", String(!isChart));
        chartButton.setAttribute("aria-pressed", String(isChart));
    }
    tableButton.onclick = () => setMode(false);
    chartButton.onclick = () => setMode(true);

    // 每張圖用自己的最高積分當作 100%，保留原始排名與小數
    function draw(chart, rows, isTeam) {
        const highest = Math.max(0, ...rows.map(row => Number(row.points) || 0));
        chart.innerHTML = rows.length ? '<p>本榜最高積分為 '+highest+' 分，長條顏色代表車隊。</p>' : '<p>此年度暫無積分資料。</p>';
        for (const row of rows) {
            const points = Number(row.points) || 0;
            const width = highest > 0 ? Math.max(0,points) / highest * 100 : 0;
            const name = isTeam ? row.name_zh || row.name_en : row.name+" · "+row.team;
            const color = teamColor(isTeam ? row.id+" "+row.name_en+" "+row.name_zh : row.team);
            const line = document.createElement("div");
            line.className = "pts-line";
            line.innerHTML = `
                <div class="pts-label"><span>${row.rank}</span>${name}<strong>${row.points} 分</strong></div>
                <div class="pts-track" aria-hidden="true"><div style="width:${width}%;background:${color}"></div></div>`;
            chart.appendChild(line);
        }
    }

    try {
        const response = await fetch("data/standings.json");
        if (!response.ok) throw new Error("積分資料讀取失敗");
        const standings = await response.json();
        const years = Object.keys(standings).map(Number)
            .filter(year => year >= 2021 && year <= 2026 && standings[year])
            .sort((a,b) => b-a);
        if (!years.length) throw new Error("找不到賽季");

        function showStandings(year) {
            const season = standings[year];
            get("standings-description").textContent = year+" 年 F1 世界錦標賽車隊與車手積分排行榜。";
            get("standings-update-date").textContent = season.updated || "—";
            for (const button of buttons.children) {
                button.classList.toggle("active", Number(button.dataset.year) === year);
            }

            // 保留原本的表格欄位與圖片
            teams.innerHTML = season.constructors.map(team => `
                <tr>
                    <td><span class="standings-rank rank-${team.rank}">${team.rank}</span></td>
                    <td><img class="standings-team-logo ${team.id}-logo" src="images/teams/${team.logo}" alt="${team.name_en}"></td>
                    <td><img class="standings-car" src="images/cars/${team.car}" alt="${team.name_en} 賽車示意圖"></td>
                    <td class="standings-team-name"><strong>${team.name_zh}</strong><small>${team.name_en}</small></td>
                    <td class="standings-points">${team.points}</td>
                </tr>`).join("");
            drivers.innerHTML = season.drivers.map(driver => `
                <tr>
                    <td><span class="standings-rank rank-${driver.rank}">${driver.rank}</span></td>
                    <td class="standings-driver-name">${driver.name}</td>
                    <td>${driver.team}</td>
                    <td class="standings-points">${driver.points}</td>
                </tr>`).join("");

            draw(teamChart, season.constructors, true);
            draw(driverChart, season.drivers, false);
        }

        for (const year of years) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "standings-season-btn";
            button.textContent = year;
            button.dataset.year = year;
            button.onclick = () => showStandings(year);
            buttons.appendChild(button);
        }
        // 支援全站搜尋傳入的年份
        const requested = Number(new URLSearchParams(location.search).get("season"));
        showStandings(years.includes(requested) ? requested : years[0]);
    } catch (error) {
        console.error(error);
        setMode(false);
        controls.remove();
        teams.innerHTML = '<tr><td colspan="5" class="race-message">無法載入車隊積分資料</td></tr>';
        drivers.innerHTML = '<tr><td colspan="4" class="race-message">無法載入車手積分資料</td></tr>';
    }
});
