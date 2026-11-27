document.addEventListener("DOMContentLoaded", async () => {

    const teamList = document.getElementById("team-list");

    try {

        // 讀取車隊與車手 JSON 資料
        const [teamsResponse, driversResponse] = await Promise.all([
            fetch("data/teams.json"),
            fetch("data/drivers.json")
        ]);

        if (!teamsResponse.ok || !driversResponse.ok) {
            throw new Error("資料讀取失敗");
        }

        const teams = await teamsResponse.json();
        const drivers = await driversResponse.json();

        // 產生所有車隊列表
        teamList.innerHTML = teams.map(team => {

            // 找出屬於這支車隊的車手
            const teamDrivers = drivers.filter(
                driver => driver.team === team.id
            );

            return `
                <details class="team-item">

                    <summary class="team-summary">

                        <div class="team-identity">

                            <span class="team-arrow"></span>

                            <img
                                class="team-logo"
                                src="images/teams/${team.logo}"
                                alt="${team.name_en}"
                            >

                            <div class="team-name">
                                <h3>${team.name_zh}</h3>
                                <p>${team.name_en}</p>
                            </div>

                        </div>

                        <div class="team-principal">
                            <span>車隊負責人</span>
                            <small>Team Principal</small>
                            <strong>${team.principal}</strong>
                        </div>

                    </summary>

                    <div class="team-expanded">

                        <div class="team-drivers-grid">

                            ${teamDrivers.map(driver => `
                                <article
                                    class="driver-card"
                                    style="--team-color: ${team.color}"
                                >

                                    <div class="driver-photo">

                                        <img
                                            src="images/drivers/${driver.image}"
                                            alt="${driver.name_en}"
                                            loading="lazy"
                                        >

                                    </div>

                                    <div class="driver-info">

                                        <div class="driver-number">
                                            ${driver.number ?? "—"}
                                        </div>

                                        <h3>${driver.name_en}</h3>

                                        <h4>${driver.name_zh}</h4>

                                        <div class="driver-nationality">

                                            <img
                                                src="images/flags/${driver.flag}"
                                                alt="${driver.country}"
                                            >

                                            <span>
                                                ${driver.country}
                                                (${driver.country_code})
                                            </span>

                                        </div>

                                        <a
                                            class="driver-profile-btn"
                                            href="driver-profile.html?id=${driver.id}"
                                        >
                                            車手介紹
                                            <small>Driver Profile</small>
                                        </a>

                                    </div>

                                </article>
                            `).join("")}

                        </div>

                    </div>

                </details>
            `;

        }).join("");

        // 同一時間只展開一支車隊
        const teamItems = document.querySelectorAll(".team-item");

        teamItems.forEach(item => {

            item.addEventListener("toggle", () => {

                if (item.open) {

                    teamItems.forEach(otherItem => {

                        if (otherItem !== item) {
                            otherItem.open = false;
                        }

                    });

                }

            });

        });

    } catch (error) {

        console.error(error);

        teamList.innerHTML = `
            <p class="race-message">
                無法載入車隊與車手資料，請稍後再試。
            </p>
        `;

    }

});