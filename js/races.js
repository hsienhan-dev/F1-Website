
// 賽程與成績頁面

let raceData = [];

const seasonButtons = document.getElementById("season-buttons");
const raceList = document.getElementById("race-list");

// 建立年份按鈕

for (let year = 2026; year >= 2021; year--) {

    const button = document.createElement("button");

    button.className = "season-btn";
    button.textContent = year + " 賽季";

    button.addEventListener("click", function () {
        showSeason(year);
    });

    button.dataset.year = year;

    seasonButtons.appendChild(button);
}

// 讀取 JSON 資料

fetch("data/races.json")
    .then(response => {
        if (!response.ok) {
            throw new Error("無法讀取資料");
        }
        return response.json();
    })
    .then(data => {
        raceData = data;
        showSeason(2026);
    })
    .catch(error => {
        raceList.textContent = "無法載入賽程資料，請使用 Live Server 預覽。";
        console.error(error);
    });

// 顯示指定年份

function showSeason(year) {

    document.getElementById("season-title").textContent =
        year + " 年賽程與成績";

    document.getElementById("season-subtitle").textContent =
        year + " Season Schedule & Results";

    document.querySelectorAll(".season-btn").forEach(button => {
        button.classList.toggle(
            "active",
            Number(button.dataset.year) === year
        );
    });

    const season = raceData.find(item => item.season === year);

    if (!season || season.races.length === 0) {
        raceList.innerHTML =
            '<p class="race-message">此年度資料整理中。</p>';
        return;
    }

    const races = [...season.races].sort(
        (a, b) => b.round - a.round
    );

    const latestCompleted = races.find(
        race => race.podium && race.podium.length > 0
    );

    raceList.innerHTML = races.map(race => `

        <details class="race-item"
            ${race === latestCompleted ? "open" : ""}>

            <summary class="race-summary">

                <div class="race-round">
                    <span class="round-badge">R${race.round}</span>
                </div>

                <div class="race-name">
                    <img class="race-flag"
                         src="images/flags/${race.flag}.png"
                         alt="${race.name_zh}"
                         onerror="this.hidden=true">

                    <div>
                        <strong>${race.name_zh}</strong>
                        <small>${race.name_en}</small>
                    </div>
                </div>

                <div>${race.date}</div>

                <div>
                    ${race.circuit_zh}
                    <small>${race.circuit_en}</small>
                </div>

            </summary>

            ${createRaceDetails(race)}

        </details>

    `).join("");
}

// 建立展開後的賽事資訊

function createRaceDetails(race) {

    if (!race.podium || race.podium.length === 0) {
        return `
            <p class="race-message">
                暫無比賽成績。
            </p>
        `;
    }

    return `

        <div class="race-expanded">

            <div class="circuit-picture">

                <img src="${race.image}"
                     alt="${race.circuit_en}"
                     onerror="this.hidden=true">

                <div class="circuit-caption">
                    ${race.name_en}
                </div>

            </div>

            <div>

                <h3 class="podium-title">
                    R${race.round}　${race.name_zh}　前三名成績
                </h3>

                <div class="podium-grid">

                    ${race.podium.map(driver => `

                        <div class="podium-card place-${driver.position}">

                            <div class="podium-position">
                                ${driver.position}
                            </div>

                            <img src="${driver.image}"
                                 alt="${driver.name}"
                                 onerror="this.hidden=true">

                            <h3>${driver.name}</h3>
                            <p>${driver.team}</p>

                        </div>

                    `).join("")}

                </div>

            </div>

        </div>

    `;
}
