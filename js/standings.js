document.addEventListener("DOMContentLoaded", async () => {

    const seasonButtons = document.getElementById(
        "standings-season-buttons"
    );

    const constructorsList = document.getElementById(
        "constructors-list"
    );

    const driversList = document.getElementById(
        "drivers-standings-list"
    );

    const updateDate = document.getElementById(
        "standings-update-date"
    );

    const description = document.getElementById(
        "standings-description"
    );

    try {

        // 讀取積分排行榜 JSON
        const response = await fetch("data/standings.json");

        if (!response.ok) {
            throw new Error("積分資料讀取失敗");
        }

        const standings = await response.json();

        // 建立年份切換按鈕
        for (let year = 2026; year >= 2021; year--) {

            const button = document.createElement("button");

            button.className = "standings-season-btn";
            button.textContent = year;
            button.dataset.year = year;

            button.addEventListener("click", () => {
                showStandings(year);
            });

            seasonButtons.appendChild(button);

        }

        // 顯示指定年份排行榜
        function showStandings(year) {

            const season = standings[year];

            if (!season) {
                return;
            }

            // 更新上方介紹文字
            description.textContent =
                `${year} 年 F1 世界錦標賽車隊與車手積分排行榜。`;

            // 更新資料日期
            updateDate.textContent = season.updated;

            // 更新年份按鈕顏色
            document.querySelectorAll(
                ".standings-season-btn"
            ).forEach(button => {

                button.classList.toggle(
                    "active",
                    Number(button.dataset.year) === year
                );

            });

            // 左側：車隊積分排行榜
            constructorsList.innerHTML =
                season.constructors.map(team => `

                    <tr>

                        <td>
                            <span class="standings-rank rank-${team.rank}">
                                ${team.rank}
                            </span>
                        </td>

                        <td>
                            <img
                                class="standings-team-logo ${team.id}-logo"
                                src="images/teams/${team.logo}"
                                alt="${team.name_en}"
                            >
                        </td>

                        <td>
                            <img
                                class="standings-car"
                                src="images/cars/${team.car}"
                                alt="${team.name_en} 賽車示意圖"
                            >
                        </td>

                        <td class="standings-team-name">
                            <strong>${team.name_zh}</strong>
                            <small>${team.name_en}</small>
                        </td>

                        <td class="standings-points">
                            ${team.points}
                        </td>

                    </tr>

                `).join("");

            // 右側：車手積分排行榜
            driversList.innerHTML =
                season.drivers.map(driver => `

                    <tr>

                        <td>
                            <span class="standings-rank rank-${driver.rank}">
                                ${driver.rank}
                            </span>
                        </td>

                        <td class="standings-driver-name">
                            ${driver.name}
                        </td>

                        <td>
                            ${driver.team}
                        </td>

                        <td class="standings-points">
                            ${driver.points}
                        </td>

                    </tr>

                `).join("");

        }

        // 預設顯示 2026 年
        showStandings(2026);

    } catch (error) {

        console.error(error);

        constructorsList.innerHTML = `
            <tr>
                <td colspan="5" class="race-message">
                    無法載入車隊積分資料
                </td>
            </tr>
        `;

        driversList.innerHTML = `
            <tr>
                <td colspan="4" class="race-message">
                    無法載入車手積分資料
                </td>
            </tr>
        `;

    }

});