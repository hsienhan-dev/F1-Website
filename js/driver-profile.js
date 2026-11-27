
// ========================================
// 車手個人介紹 DRIVER PROFILE
// ========================================

document.addEventListener("DOMContentLoaded", async function () {

    try {

        // 讀取車手個人資料 JSON
        const response = await fetch("data/driver-profiles.json");

        if (!response.ok) {
            throw new Error("無法讀取車手資料");
        }

        const data = await response.json();
        const drivers = data.drivers;

        // 從網址取得車手 ID
        const params = new URLSearchParams(window.location.search);
        const driverId = params.get("id") || "max";

        // 尋找對應的車手
        const driver = drivers.find(item => item.id === driverId);

        if (!driver) {
            throw new Error("找不到這位車手");
        }

        // 設定網頁標題
        document.title = `${driver.name} | F1 Information`;

        // 設定車隊代表色
        document.getElementById("driver-profile-page")
            .style.setProperty("--team-color", driver.teamColor);

        // 顯示各個介紹區塊
        renderHero(driver);
        renderInfo(driver);
        renderHighlights(driver);
        renderCareer(driver);
        renderDrivingStyle(driver);
        renderAchievements(driver);
        renderBeyondTrack(driver);
        renderNavigation(driver, drivers);

    } catch (error) {

        console.error(error);

        document.getElementById("driver-profile-page").innerHTML = `
            <div class="profile-error">
                <h2>無法載入車手資料</h2>
                <p>${error.message}</p>
                <a href="drivers.html">← 返回車手與車隊</a>
            </div>
        `;

    }

});


// ========================================
// 自動計算車手年齡
// ========================================

function calculateAge(birthday) {

    const [year, month, day] = birthday.split("-").map(Number);
    const today = new Date();

    let age = today.getFullYear() - year;

    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    if (
        currentMonth < month ||
        (currentMonth === month && currentDay < day)
    ) {
        age--;
    }

    return age;

}


// ========================================
// 格式化車手號碼
// ========================================

function formatNumber(number) {

    if (number === null || number === undefined) {
        return "—";
    }

    return String(number).padStart(2, "0");

}


// ========================================
// 共用區塊標題
// ========================================

function sectionTitle(chinese, english) {

    return `
        <h2 class="profile-section-title">
            ${chinese}
            <span>${english}</span>
        </h2>
    `;

}


// ========================================
// 大型人物封面
// ========================================

function renderHero(driver) {

    const container = document.getElementById("profile-hero");

    const nicknames = (driver.nicknames || [])
        .map(nickname => `
            <span class="profile-nickname">
                ${nickname}
            </span>
        `).join("");

    container.innerHTML = `

        <div class="profile-hero-content">

            <div class="profile-team">
                ${driver.team}
            </div>

            <div class="profile-number">
                ${formatNumber(driver.number)}
            </div>

            <div class="profile-first-name">
                ${driver.firstName}
            </div>

            <h1 class="profile-last-name">
                ${driver.lastName}
            </h1>

            <div class="profile-chinese-name">
                ${driver.chineseName}
            </div>

            ${driver.subtitle ? `
                <div class="profile-subtitle">
                    ${driver.subtitle}
                </div>
            ` : ""}

            ${nicknames ? `
                <div class="profile-nicknames">
                    ${nicknames}
                </div>
            ` : ""}

        </div>

        ${driver.portrait ? `
            <img
                class="profile-portrait"
                src="${driver.portrait}"
                alt="${driver.name}"
            >
        ` : ""}

    `;

}


// ========================================
// 基本資料
// ========================================

function renderInfo(driver) {

    const container = document.getElementById("profile-info");

    const information = [

        {
            label: "代表國籍",
            value: `${driver.flag || ""} ${driver.nationality}`
        },

        {
            label: "出生國家",
            value: driver.birthCountry
        },

        {
            label: "出生日期",
            value: driver.birthday.replace(/-/g, ".")
        },

        {
            label: "年齡",
            value: `${calculateAge(driver.birthday)} 歲`
        },

        {
            label: "車手號碼",
            value: formatNumber(driver.number)
        },

        {
            label: "所屬車隊",
            value: driver.team
        }

    ];

    // 有代表動物才顯示
    if (driver.animal) {

        information.push({
            label: "代表動物",
            value: driver.animal
        });

    }

    const cards = information.map(item => `

        <div class="profile-info-item">

            <span class="profile-info-label">
                ${item.label}
            </span>

            <span class="profile-info-value">
                ${item.value}
            </span>

        </div>

    `).join("");

    container.innerHTML = `

        ${sectionTitle("基本資料", "DRIVER PROFILE")}

        <div class="profile-info-grid">
            ${cards}
        </div>

    `;

}


// ========================================
// 生涯成就數字卡片
// ========================================

function renderHighlights(driver) {

    const container = document.getElementById("profile-highlights");

    if (!driver.highlights || driver.highlights.length === 0) {
        container.hidden = true;
        return;
    }

    container.innerHTML = driver.highlights.map(item => `

        <div class="profile-highlight-card">

            <div class="profile-highlight-value">
                ${item.value}
            </div>

            <div class="profile-highlight-label">
                ${item.label}
            </div>

        </div>

    `).join("");

}


// ========================================
// 職業生涯
// ========================================

function renderCareer(driver) {

    const container = document.getElementById("profile-career");

    if (!driver.career || driver.career.length === 0) {
        container.hidden = true;
        return;
    }

    const careerItems = driver.career.map(item => `

        <article class="profile-career-item ${item.image ? "" : "no-image"}">

            ${item.image ? `
                <img
                    class="profile-career-image"
                    src="${item.image}"
                    alt="${item.title}"
                    loading="lazy"
                >
            ` : ""}

            <div class="profile-career-content">

                <div class="profile-career-period">
                    ${item.period}
                </div>

                <h3 class="profile-career-title">
                    ${item.title}
                </h3>

                <p class="profile-career-description">
                    ${item.description}
                </p>

            </div>

        </article>

    `).join("");

    container.innerHTML = `

        ${sectionTitle("職業生涯", "CAREER JOURNEY")}

        <div class="profile-career-list">
            ${careerItems}
        </div>

    `;

}


// ========================================
// 駕駛風格
// ========================================

function renderDrivingStyle(driver) {

    const container = document.getElementById("profile-driving");

    if (!driver.drivingStyle) {
        container.hidden = true;
        return;
    }

    const style = driver.drivingStyle;

    const paragraphs = (style.paragraphs || [])
        .map(paragraph => `<p>${paragraph}</p>`)
        .join("");

    container.innerHTML = `

        ${sectionTitle("駕駛風格", "DRIVING STYLE")}

        ${style.image ? `
            <img
                class="profile-driving-image"
                src="${style.image}"
                alt="${style.title}"
                loading="lazy"
            >
        ` : ""}

        <h3 class="profile-driving-title">
            ${style.title}
        </h3>

        <div class="profile-driving-description">
            ${paragraphs}
        </div>

    `;

}


// ========================================
// 生涯成就
// ========================================

function renderAchievements(driver) {

    const container = document.getElementById("profile-achievements");

    if (!driver.achievements || driver.achievements.length === 0) {
        container.hidden = true;
        return;
    }

    const achievements = driver.achievements.map(item => `

        <div class="profile-achievement-item">

            <span class="profile-achievement-icon">
                ★
            </span>

            <span>${item}</span>

        </div>

    `).join("");

    container.innerHTML = `

        ${sectionTitle("生涯成就", "CAREER ACHIEVEMENTS")}

        <div class="profile-achievement-list">
            ${achievements}
        </div>

    `;

}


// ========================================
// 賽道之外、個人趣聞與經典迷因
// ========================================

function renderBeyondTrack(driver) {

    const container = document.getElementById("profile-beyond");

    if (!driver.beyondTrack || driver.beyondTrack.length === 0) {
        container.hidden = true;
        return;
    }

    const cards = driver.beyondTrack.map(item => `

        <article class="profile-beyond-card">

            ${item.image ? `
                <img
                    class="profile-beyond-image"
                    src="${item.image}"
                    alt="${item.title}"
                    loading="lazy"
                >
            ` : ""}

            <div class="profile-beyond-content">

                <span class="profile-beyond-category">
                    ${item.category}
                </span>

                <h3 class="profile-beyond-title">
                    ${item.title}
                </h3>

                <p class="profile-beyond-description">
                    ${item.description}
                </p>

            </div>

        </article>

    `).join("");

    container.innerHTML = `

        ${sectionTitle("賽道之外", "BEYOND THE TRACK")}

        <div class="profile-beyond-grid">
            ${cards}
        </div>

    `;

}


// ========================================
// 上一位與下一位車手
// ========================================

function renderNavigation(driver, drivers) {

    const container = document.getElementById("profile-navigation");

    const currentIndex = drivers.findIndex(
        item => item.id === driver.id
    );

    const previous = drivers[currentIndex - 1];
    const next = drivers[currentIndex + 1];

    container.innerHTML = `

        ${previous ? `
            <a
                class="profile-nav-previous"
                href="driver-profile.html?id=${encodeURIComponent(previous.id)}"
            >
                ← ${previous.name}
            </a>
        ` : ""}

        <a
            class="profile-nav-back"
            href="drivers.html"
        >
            返回車手列表
        </a>

        ${next ? `
            <a
                class="profile-nav-next"
                href="driver-profile.html?id=${encodeURIComponent(next.id)}"
            >
                ${next.name} →
            </a>
        ` : ""}

    `;

}
