
// =========================
// 全站共用導覽列
// =========================

const header = document.getElementById("site-header");

if (header) {
    header.innerHTML = `
        <nav class="navbar">

            <a href="index.html" class="brand">

                <img src="images/logo.png"
                     alt="F1 Logo"
                     class="brand-logo">

                <div class="brand-text">
                    <strong>F1 賽事資訊網站</strong>
                    <small>F1 Racing Hub</small>
                </div>

            </a>

            <button class="menu-toggle"
                    id="menu-toggle"
                    type="button"
                    aria-label="開啟導覽選單"
                    aria-expanded="false"
                    aria-controls="nav-links">
                ☰
            </button>

            <div class="nav-links" id="nav-links">

                <a href="races.html">
                    <span class="nav-zh">賽程與成績</span>
                    <span class="nav-en">Schedule & Results</span>
                </a>

                <a href="drivers.html">
                    <span class="nav-zh">車手與車隊</span>
                    <span class="nav-en">Drivers & Teams</span>
                </a>

                <a href="standings.html">
                    <span class="nav-zh">積分排行榜</span>
                    <span class="nav-en">Standings</span>
                </a>

                <a href="history.html">
                    <span class="nav-zh">歷史紀錄</span>
                    <span class="nav-en">History</span>
                </a>

                <a href="knowledge.html">
                    <span class="nav-zh">F1 知識庫</span>
                    <span class="nav-en">F1 Guide</span>
                </a>

            </div>

        </nav>
    `;
}

// =========================
// 標示目前所在頁面
// =========================

const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-links a").forEach(link => {

    const targetPage = link.getAttribute("href");

    if (
        targetPage === currentPage ||
        (currentPage === "driver-profile.html" &&
         targetPage === "drivers.html")
    ) {
        link.classList.add("active");
    }

});

// =========================
// 手機版導覽列開關
// =========================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", function () {

        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", isOpen);

    });

}

// =========================
// 全站共用頁尾
// =========================

const footer = document.getElementById("site-footer");

if (footer) {
    footer.innerHTML = `
        <div class="site-footer">

            <p>F1 Racing Hub | Formula 1 資訊站</p>

            <p>2026 網頁前端程式設計專題</p>

            <p>製作者：韓佳憪</p>

            <p>本網站僅供學術與教育用途，非 F1 官方網站。</p>

        </div>
    `;
}
