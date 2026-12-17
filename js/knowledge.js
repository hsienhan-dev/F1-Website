document.addEventListener("DOMContentLoaded", async () => {

    // SVG 圖示
    const icons = {

        "checkered-flag": `
            <path d="M4 22V3"/>
            <path d="M4 3c5-4 10 4 16 0v12c-6 4-11-4-16 0"/>
            <path d="M9 3v11M15 4v11M4 8c5-4 10 4 16 0"/>
        `,

        "settings": `
            <path d="M9 3h6l1 3 3 1 3 5-2 3-1 4-4 2H9l-4-2-1-4-2-3 3-5 3-1z"/>
            <circle cx="12" cy="12" r="4"/>
        `,

        "tyre": `
            <circle cx="12" cy="12" r="10"/>
            <circle cx="12" cy="12" r="6"/>
            <circle cx="12" cy="12" r="2"/>
            <path d="M12 6v4M12 14v4M6 12h4M14 12h4"/>
        `,

        "flag": `
            <path d="M4 22V3"/>
            <path d="M4 3c6-4 10 4 16 0v12c-6 4-10-4-16 0"/>
        `

    };

    function getIcon(name) {

        return `
            <svg viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.6"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">

                ${icons[name] || icons.flag}

            </svg>
        `;

    }

    // 基本規則小區塊標題
    function ruleHeading(number, title, english) {

        return `
            <div class="guide-rule-heading">

                <span class="guide-rule-number">
                    ${number}
                </span>

                <h3>${title}</h3>

                <span>(${english})</span>

            </div>
        `;

    }

    try {

        // 讀取 JSON
        const response = await fetch("data/knowledge.json");

        if (!response.ok) {
            throw new Error("知識庫資料讀取失敗");
        }

        const data = await response.json();


        // =========================
        // 四大主題導覽卡片
        // =========================

        const navigation = document.getElementById(
            "guide-navigation"
        );

        navigation.innerHTML = data.categories.map(category => `

            <a class="guide-nav-card"
               href="#guide-${category.id}"
               data-target="guide-${category.id}">

                <div class="guide-nav-background">

                    <img src="${category.image}" alt="">

                </div>

                <div class="guide-nav-content">

                    <div class="guide-nav-icon">

                        ${getIcon(category.icon)}

                    </div>

                    <div class="guide-nav-text">

                        <h2>${category.title}</h2>

                        <p>${category.description}</p>

                    </div>

                </div>

                <span class="guide-nav-arrow">›</span>

            </a>

        `).join("");


        // 點擊主題卡片，自動展開並跳轉
        document.querySelectorAll(".guide-nav-card")
            .forEach(card => {

                card.addEventListener("click", event => {

                    event.preventDefault();

                    const target = document.getElementById(
                        card.dataset.target
                    );

                    if (target) {

                        if (window.jQuery) {
                            $("#guide-key").val("").trigger("input");
                        }
                        target.open = true;

                        target.scrollIntoView({
                            behavior: "smooth",
                            block: "start"
                        });

                    }

                });

            });


        // =========================
        // F1 基本規則
        // =========================

        const rules = data.rules;

        document.getElementById("rules-content").innerHTML = `

            <div class="guide-rules-grid">

                <!-- 1. 比賽週末流程 -->

                <article class="guide-rule-card">

                    ${ruleHeading(
                        1,
                        rules.weekend.title,
                        rules.weekend.english
                    )}

                    <div class="guide-rule-body">

                        <p>${rules.weekend.description}</p>

                        <div class="guide-flow">

                            ${rules.weekend.days.map((day, index) => `

                                ${index > 0 ? `
                                    <span class="guide-flow-arrow">
                                        →
                                    </span>
                                ` : ""}

                                <div class="guide-flow-box">

                                    <h4>${day.day}</h4>

                                    ${day.events.map(event => `
                                        <p>${event}</p>
                                    `).join("")}

                                </div>

                            `).join("")}

                        </div>

                        <p class="guide-note">
                            ${rules.weekend.sprint_note}
                        </p>

                    </div>

                </article>


                <!-- 2. 排位賽 -->

                <article class="guide-rule-card">

                    ${ruleHeading(
                        2,
                        rules.qualifying.title,
                        rules.qualifying.english
                    )}

                    <div class="guide-rule-body">

                        <p>${rules.qualifying.description}</p>

                        <div class="guide-flow">

                            ${rules.qualifying.stages.map((stage, index) => `

                                ${index > 0 ? `
                                    <span class="guide-flow-arrow">
                                        →
                                    </span>
                                ` : ""}

                                <div class="guide-flow-box">

                                    <h4>${stage.name}</h4>

                                    <p>${stage.duration}</p>

                                    <p>${stage.description}</p>

                                </div>

                            `).join("")}

                        </div>

                    </div>

                </article>


                <!-- 3. 正賽 -->

                <article class="guide-rule-card">

                    ${ruleHeading(
                        3,
                        rules.race.title,
                        rules.race.english
                    )}

                    <div class="guide-rule-body">

                        <div class="guide-race-layout">

                            <img
                                src="${rules.race.image}"
                                alt="F1 正賽"
                                class="guide-race-image"
                            >

                            <ul>

                                ${rules.race.items.map(item => `
                                    <li>${item}</li>
                                `).join("")}

                            </ul>

                        </div>

                    </div>

                </article>


                <!-- 4. 積分制度 -->

                <article class="guide-rule-card">

                    ${ruleHeading(
                        4,
                        rules.points.title,
                        rules.points.english
                    )}

                    <div class="guide-rule-body">

                        <p>${rules.points.description}</p>

                        <div class="guide-table-wrapper">

                            <table class="guide-points-table">

                                <tr>

                                    <th>名次</th>

                                    ${rules.points.positions.map(position => `
                                        <td>${position}</td>
                                    `).join("")}

                                </tr>

                                <tr>

                                    <th>積分</th>

                                    ${rules.points.scores.map(score => `
                                        <td>${score}</td>
                                    `).join("")}

                                </tr>

                            </table>

                        </div>

                        <div class="guide-sprint-points">

                            <h4>⚡ Sprint 衝刺賽積分：</h4>

                            <p>
                                前 8 名可獲得積分：
                                ${rules.points.sprint_scores.join("・")}
                            </p>

                        </div>

                        <p class="guide-note">
                            ⚠ ${rules.points.note}
                        </p>

                    </div>

                </article>

            </div>

        `;


        // =========================
        // F1 賽車構造
        // =========================

        const construction = data.construction;

        document.getElementById(
            "construction-content"
        ).innerHTML = `

            <p class="guide-section-description">

                ${construction.description}

            </p>

            <div class="guide-construction-banner">

                <img
                    src="${construction.image}"
                    alt="F1 賽車構造"
                >

            </div>

            <div class="guide-parts-grid">

                ${construction.parts.map((part, index) => `

                    <article class="guide-info-card">

                        <div class="guide-info-number">

                            ${String(index + 1).padStart(2, "0")}

                        </div>

                        <div class="guide-info-text">

                            <h3>${part.title}</h3>

                            <h4>${part.english}</h4>

                            <p>${part.description}</p>

                        </div>

                    </article>

                `).join("")}

            </div>

        `;


        // =========================
        // 輪胎與進站策略
        // =========================

        const tyres = data.tyres;

        document.getElementById(
            "tyres-content"
        ).innerHTML = `

            <p class="guide-section-description">

                ${tyres.description}

            </p>

            <h3 class="guide-subtitle">

                輪胎種類 | Tyre Compounds

            </h3>

            <div class="guide-tyres-grid">

                ${tyres.compounds.map(tyre => `

                    <article class="guide-tyre-card"
                             style="--tyre-color: ${tyre.color}">

                        <div class="guide-tyre-wheel">

                            <div class="guide-tyre-rim"></div>

                        </div>

                        <h3>${tyre.name}</h3>

                        <h4>${tyre.english}</h4>

                        <div class="guide-tyre-specs">

                            <p>抓地力：${tyre.grip}</p>

                            <p>耐用性：${tyre.durability}</p>

                            <p>適用：${tyre.condition}</p>

                        </div>

                        <p class="guide-tyre-description">

                            ${tyre.description}

                        </p>

                    </article>

                `).join("")}

            </div>

            <h3 class="guide-subtitle">

                進站策略 | Pit Strategies

            </h3>

            <div class="guide-strategies-grid">

                ${tyres.strategies.map((strategy, index) => `

                    <article class="guide-info-card">

                        <div class="guide-info-number">

                            ${String(index + 1).padStart(2, "0")}

                        </div>

                        <div class="guide-info-text">

                            <h3>${strategy.title}</h3>

                            <h4>${strategy.english}</h4>

                            <p>${strategy.description}</p>

                        </div>

                    </article>

                `).join("")}

            </div>

            <p class="guide-note">

                ⚠ ${tyres.note}

            </p>

        `;


        // =========================
        // 常見旗號
        // =========================

        const flags = data.flags;

        document.getElementById(
            "flags-content"
        ).innerHTML = `

            <p class="guide-section-description">

                ${flags.description}

            </p>

            <div class="guide-flags-grid">

                ${flags.items.map(flag => `

                    <article class="guide-flag-card">

                        <div class="guide-flag-display">

                            <div
                                class="guide-flag-shape flag-${flag.pattern}"
                                style="--flag-color: ${flag.color}"
                                role="img"
                                aria-label="${flag.name}"
                            ></div>

                        </div>

                        <div class="guide-flag-text">

                            <h3>${flag.name}</h3>

                            <h4>${flag.english}</h4>

                            <p>${flag.description}</p>

                        </div>

                    </article>

                `).join("")}

            </div>

        `;


        if (window.jQuery) setupGuide(window.jQuery);

    } catch (error) {

        console.error(error);

        const containers = [
            "guide-navigation",
            "rules-content",
            "construction-content",
            "tyres-content",
            "flags-content"
        ];

        containers.forEach(id => {

            const element = document.getElementById(id);

            if (element) {

                element.innerHTML = `
                    <p class="race-message">
                        無法載入 F1 知識庫資料
                    </p>
                `;

            }

        });

    }

});

// JSON 內容產生後，再設定知識庫互動
function setupGuide($) {
    const panels = $(".guide-panel");
    const input = $("#guide-key");
    const speed = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220;
    $("#guide-tools").prop("hidden", false);

    // 先打開 details 才能播放展開動畫，收合時則等動畫結束再關閉。
    function slide(panel, open) {
        const body = $(panel).children(".guide-panel-content");
        body.stop(true, true);
        if (panel.open === open) return;

        if (open) {
            panel.open = true;
            body.hide().slideDown(speed);
        } else {
            body.slideUp(speed, function () {
                panel.open = false;
                body.css("display", "");
            });
        }
    }

    $(".guide-panel-header").on("click", function (event) {
        event.preventDefault();
        const panel = this.parentElement;
        $(panel).children(".guide-panel-content").stop(true, true);
        slide(panel, !panel.open);
    });

    $("#guide-all, #guide-none").on("click", function () {
        const open = this.id === "guide-all";
        panels.each(function () {
            if (!this.hidden) slide(this, open);
        });
    });

    function normalize(text) {
        return text.toLowerCase().replace(/\s+/g, "");
    }

    // 每張知識卡算一項，搜尋時只展開有結果的主題。
    function search() {
        const key = normalize(input.val());
        let total = 0;
        panels.each(function () {
            const panel = $(this);
            panel.children(".guide-panel-content").stop(true, true);
            const title = normalize(panel.find("summary").text());
            let count = 0;
            panel.find("article").each(function () {
                const group = $(this).parent().prev(".guide-subtitle").text();
                const text = normalize($(this).text());
                const match = title.includes(key) || text.includes(key)
                    || normalize(group).includes(key);
                this.hidden = !match;
                if (match) count++;
            });

            // 輪胎與進站策略共用一個主題，隱藏沒有結果的小標題。
            panel.find(".guide-subtitle").each(function () {
                const empty = $(this).next().find("article:not([hidden])").length === 0;
                this.hidden = empty;
                $(this).next().prop("hidden", empty);
            });
            this.hidden = count === 0;
            this.open = key ? count > 0 : this.id === "guide-rules";
            total += count;
        });

        $("#guide-count").text(total === 0 ? "找不到符合的項目，請換個關鍵字。"
            : key ? "找到 " + total + " 項相關知識" : "共 " + total + " 項知識");
    }

    input.on("input", search);
    $("#guide-clear").on("click", function () {
        input.val("").trigger("input").trigger("focus");
    });
    search();
}
