document.addEventListener("DOMContentLoaded", async () => {

    const teamList = document.getElementById("team-list");

    const searchInput = document.getElementById("driver-search");
    const clearButton = document.getElementById("clear-search");
    const searchResult = document.getElementById("search-result");

    // 讀取瀏覽器內的收藏紀錄
    let favorites = [];
    let showFavorites = false;

    try {
        const saved = JSON.parse(
            localStorage.getItem("f1Favorites") || "[]"
        );

        if (Array.isArray(saved)) {
            favorites = [...new Set(saved)];
        }
    } catch (error) {
        console.warn("無法讀取收藏紀錄", error);
    }

    try {

        // 使用 AJAX 讀取 JSON
        const [teamsResponse, driversResponse] = await Promise.all([
            fetch("data/teams.json"),
            fetch("data/drivers.json")
        ]);

        if (!teamsResponse.ok || !driversResponse.ok) {
            throw new Error("資料讀取失敗");
        }

        const teams = await teamsResponse.json();
        const drivers = await driversResponse.json();

        // 移除已不存在的車手
        favorites = favorites.filter(id =>
            drivers.some(driver => driver.id === id)
        );

        // 建立我的收藏按鈕
        const favoriteButton = document.createElement("button");

        favoriteButton.type = "button";
        favoriteButton.className = "favorite-filter";

        clearButton.insertAdjacentElement("afterend", favoriteButton);

        // 更新收藏數量
        function updateFavoriteCount() {

            favoriteButton.textContent =
                `♥ 我的收藏 (${favorites.length})`;

            favoriteButton.classList.toggle(
                "favorite-active",
                showFavorites
            );

            favoriteButton.setAttribute(
                "aria-pressed",
                String(showFavorites)
            );
        }

        updateFavoriteCount();

        // 建立車隊與車手列表
        teamList.innerHTML = teams.map(team => {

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
                                    data-id="${driver.id}"
                                    style="--team-color: ${team.color}"
                                >

                                    <button
                                        type="button"
                                        class="favorite-btn ${
                                            favorites.includes(driver.id)
                                            ? "favorited" : ""
                                        }"
                                        data-id="${driver.id}"
                                        aria-label="收藏 ${driver.name_en}"
                                        aria-pressed="${favorites.includes(driver.id)}"
                                    >
                                        ${favorites.includes(driver.id)
                                            ? "♥" : "♡"}
                                    </button>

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

        const teamItems = teamList.querySelectorAll(".team-item");

        // 一般模式下只展開一支車隊
        teamItems.forEach(item => {

            item.addEventListener("toggle", () => {

                if (item.open && !showFavorites) {

                    teamItems.forEach(otherItem => {

                        if (otherItem !== item) {
                            otherItem.open = false;
                        }

                    });
                }
            });
        });

        // 收藏與取消收藏
        teamList.addEventListener("click", event => {

            const button = event.target.closest(".favorite-btn");

            if (!button) return;

            const id = button.dataset.id;

            if (favorites.includes(id)) {

                // 取消收藏
                favorites = favorites.filter(
                    favoriteId => favoriteId !== id
                );

            } else {

                // 新增收藏
                favorites.push(id);

            }

            // 將收藏資料儲存在瀏覽器
            try {
                localStorage.setItem(
                    "f1Favorites",
                    JSON.stringify(favorites)
                );
            } catch (error) {
                alert("目前無法儲存收藏，重新整理後可能會消失。");
            }

            const isFavorite = favorites.includes(id);

            button.classList.toggle("favorited", isFavorite);

            button.textContent = isFavorite ? "♥" : "♡";

            button.setAttribute(
                "aria-pressed",
                String(isFavorite)
            );

            updateFavoriteCount();
            searchDrivers();

        });

        // 搜尋車手、車隊及收藏
        function searchDrivers() {

            const keyword = searchInput.value
                .trim()
                .toLowerCase();

            let count = 0;
            let driverCount = 0;

            teamItems.forEach((item, index) => {

                const team = teams[index];

                const cards = item.querySelectorAll(".driver-card");

                const matchTeam =
                    team.name_zh.includes(keyword) ||
                    team.name_en.toLowerCase().includes(keyword);

                let hasMatch = false;

                cards.forEach(card => {

                    const driver = drivers.find(
                        driver => driver.id === card.dataset.id
                    );

                    const matchDriver =
                        driver.name_zh.includes(keyword) ||
                        driver.name_en.toLowerCase().includes(keyword) ||
                        driver.country.includes(keyword) ||
                        driver.country_code.toLowerCase().includes(keyword) ||
                        String(driver.number ?? "") === keyword;

                    const matchFavorite =
                        !showFavorites ||
                        favorites.includes(driver.id);

                    const visible =
                        (matchTeam || matchDriver) && matchFavorite;

                    card.style.display = visible ? "" : "none";

                    if (visible) {
                        hasMatch = true;
                        driverCount++;
                    }

                });

                if (hasMatch) {

                    item.style.display = "";
                    count++;

                    // 收藏模式自動展開車隊
                    if (showFavorites) {
                        item.open = true;
                    }

                } else {

                    item.style.display = "none";
                    item.open = false;

                }

            });

            // 顯示搜尋結果
            if (showFavorites && favorites.length === 0) {

                searchResult.textContent =
                    "尚未收藏任何車手，點擊愛心即可加入收藏。";

            } else if (count === 0) {

                searchResult.textContent =
                    "找不到符合條件的車手或車隊。";

            } else if (showFavorites) {

                searchResult.textContent =
                    `目前顯示 ${driverCount} 位收藏車手`;

            } else if (keyword !== "") {

                searchResult.textContent =
                    `共找到 ${count} 支符合條件的車隊`;

            } else {

                searchResult.textContent = "";

            }

        }

        // 我的收藏模式切換
        favoriteButton.addEventListener("click", () => {

            showFavorites = !showFavorites;

            searchInput.value = "";

            if (!showFavorites) {
                teamItems.forEach(item => item.open = false);
            }

            updateFavoriteCount();
            searchDrivers();

        });

        // 即時搜尋
        searchInput.addEventListener("input", searchDrivers);

        // 清除搜尋
        clearButton.addEventListener("click", () => {

            searchInput.value = "";

            showFavorites = false;

            teamItems.forEach(item => item.open = false);

            updateFavoriteCount();
            searchDrivers();

            searchInput.focus();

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