document.addEventListener("DOMContentLoaded", async () => {

    const championsList = document.getElementById("champions-list");
    const recordsList = document.getElementById("history-records-list");

    // 歷史紀錄專用 SVG 圖示
    const icons = {

        trophy: `
            <path d="M7 3h10v7a5 5 0 0 1-10 0z"/>
            <path d="M7 5H3v3a4 4 0 0 0 4 4"/>
            <path d="M17 5h4v3a4 4 0 0 1-4 4"/>
            <path d="M12 15v5M7 21h10"/>
        `,

        steering: `
            <circle cx="12" cy="12" r="9"/>
            <circle cx="12" cy="12" r="2"/>
            <path d="M3 10l7 2M21 10l-7 2M12 14v7"/>
        `,

        podium: `
            <path d="M3 13h6v8H3z"/>
            <path d="M9 4h6v17H9z"/>
            <path d="M15 10h6v11h-6z"/>
            <path d="M11 8l1-1v5"/>
        `,

        timer: `
            <circle cx="12" cy="14" r="8"/>
            <path d="M12 6V3M9 3h6"/>
            <path d="M12 14l4-4M18 6l2-2"/>
        `,

        flag: `
            <path d="M4 22V3"/>
            <path d="M4 3c5-4 10 4 16 0v12c-6 4-11-4-16 0"/>
            <path d="M9 3v11M15 4v11M4 8c5-4 10 4 16 0"/>
        `,

        crown: `
            <path d="M3 6l5 5 4-8 4 8 5-5-3 13H6z"/>
            <path d="M6 22h12"/>
        `,

        mercedes: `
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 2v10L3.3 17M12 12l8.7 5"/>
        `

    };

    // 產生 SVG 圖示
    function getIcon(name) {

        return `
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
            >
                ${icons[name] || icons.trophy}
            </svg>
        `;

    }

    try {

        // 讀取歷史紀錄 JSON
        const response = await fetch("data/history.json");

        if (!response.ok) {
            throw new Error("歷史紀錄資料讀取失敗");
        }

        const history = await response.json();

        // 產生歷年世界冠軍表格
        championsList.innerHTML = history.champions.map(champion => `

            <tr>

                <td>

                    <div class="champion-year">

                        <img
                            src="images/history/laurel.png"
                            alt=""
                            class="champion-laurel"
                        >

                        <strong>${champion.year}</strong>

                    </div>

                </td>

                <td class="champion-driver">
                    ${champion.driver}
                </td>

                <td>

                    <div class="champion-team">

                        <img
                            src="images/teams/${champion.logo}"
                            alt="${champion.team}"
                            class="champion-team-logo ${champion.logo.replace(".png", "")}-logo"
                        >

                        <span>${champion.team}</span>

                    </div>

                </td>

            </tr>

        `).join("");

        // 產生八張歷史紀錄卡片
        recordsList.innerHTML = history.records.map(record => `

            <article class="history-record-card" id="${record.id}">

                <div class="history-record-background">

                    <img
                        src="${record.image}"
                        alt=""
                        loading="lazy"
                    >

                </div>

                <div class="history-record-content">

                    <div class="history-record-heading">

                        <div class="history-record-icon">
                            ${getIcon(record.icon)}
                        </div>

                        <div class="history-record-title">

                            <h3>${record.title_zh}</h3>

                            <p>${record.title_en}</p>

                        </div>

                    </div>

                    <div class="history-record-value">

                        <strong>${record.value}</strong>

                        <span>${record.unit}</span>

                    </div>

                    <div class="history-record-holder">
                        ${record.holder}
                    </div>

                    ${record.description ? `
                        <p class="history-record-description">
                            ${record.description}
                        </p>
                    ` : ""}

                </div>

            </article>

        `).join("");

    } catch (error) {

        console.error(error);

        championsList.innerHTML = `
            <tr>
                <td colspan="3" class="race-message">
                    無法載入世界冠軍資料
                </td>
            </tr>
        `;

        recordsList.innerHTML = `
            <p class="race-message">
                無法載入歷史紀錄資料
            </p>
        `;

    }

});