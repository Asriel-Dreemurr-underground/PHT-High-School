// Shared header/footer for the category pages of PHT Cosmic Portal.
(function () {
  "use strict";

  const NAV = [
    { key: "nav.home", label: "Trang chủ", href: "index.html", id: "home" },
    { key: "nav.constellations", label: "Bản đồ sao", href: "stars.html", id: "stars" },
    { key: "nav.about", label: "Nhà trường", href: "about.html", id: "about" },
    { key: "nav.gallery", label: "Diện mạo", href: "gallery.html", id: "gallery" },
    { key: "nav.clubs", label: "Câu lạc bộ", href: "clubs.html", id: "clubs" },
    { key: "nav.schedule", label: "Thời khóa biểu", href: "schedule.html", id: "schedule" }
  ];

  const MORE_NAV = [
    { key: "nav.news", label: "Tin tức", href: "news.html", id: "news" },
    { key: "nav.visit", label: "Liên hệ", href: "visit.html", id: "visit" },
    { key: "nav.game", label: "Trò chơi", href: "game.html", id: "game" },
    { key: null, label: "c3phamhongthai.edu.vn", href: "https://c3phamhongthai.edu.vn/vi/", id: "official", external: true }
  ];

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function navLink(item, active) {
    const i18n = item.key ? ` data-i18n="${esc(item.key)}"` : "";
    const current = active === item.id ? ' aria-current="page"' : "";
    const external = item.external ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a href="${esc(item.href)}"${i18n}${current}${external}>${esc(item.label)}</a>`;
  }

  function header(active) {
    const moreActive = MORE_NAV.some((item) => item.id === active);
    return `
      <header class="site-header">
        <div class="container header-inner">
          <a href="index.html" class="brand">
            <div class="brand-crest" aria-hidden="true">
              <img class="brand-logo" src="assets/logo.png" alt="" width="160" height="160" decoding="async" />
            </div>
            <div class="brand-text">
              <span class="brand-title" data-i18n="brand.name">THPT Phạm Hồng Thái</span>
              <span class="brand-sub" data-i18n="brand.tagline">Cổng Thông Tin Vũ Trụ • Ba Đình, Hà Nội</span>
            </div>
          </a>

          <nav id="main-nav" class="main-nav" aria-label="Primary Navigation">
            ${NAV.map((item) => navLink(item, active)).join("\n            ")}
            <div class="nav-dropdown${moreActive ? " active" : ""}">
              <button type="button" class="nav-dropdown-toggle" aria-haspopup="true" aria-expanded="false"><span data-i18n="nav.explore">Khám phá</span> <span aria-hidden="true">▾</span></button>
              <div class="nav-dropdown-menu" role="menu">
                ${MORE_NAV.map((item) => navLink(item, active).replace("<a ", '<a role="menuitem" ')).join("\n                ")}
              </div>
            </div>
          </nav>

          <div class="header-controls">
            <select id="theme-select" class="control-select" data-i18n-aria="header.themeLabel" aria-label="Giao diện vũ trụ">
              <option value="deep-space">Deep Space</option>
              <option value="aurora">Aurora</option>
              <option value="solar-gold">Solar Gold</option>
              <option value="daylight-nebula">Daylight Nebula</option>
            </select>

            <div class="lang-toggle" role="group" aria-label="Language">
              <button type="button" class="lang-btn active" data-lang-btn="vi">VI</button>
              <button type="button" class="lang-btn" data-lang-btn="en">EN</button>
            </div>

            <button type="button" id="account-btn" class="btn btn-secondary btn-sm" data-i18n="header.loginBtn">Tài khoản</button>
          </div>

          <button type="button" id="mobile-menu-btn" class="mobile-menu-btn" data-i18n-aria="header.menuBtn" aria-label="Mở menu điều hướng">☰</button>
        </div>
      </header>`;
  }

  function authModal() {
    return `
      <div id="auth-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
        <div class="modal-dialog">
          <div class="modal-header">
            <h3 id="auth-modal-title" style="margin:0;">Tài khoản</h3>
            <button type="button" id="close-auth-modal" class="close-btn" aria-label="Close">✕</button>
          </div>
          <div id="auth-modal-body"></div>
        </div>
      </div>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <div class="footer-brand">
              <img class="footer-logo" src="assets/logo.png" alt="" width="160" height="160" loading="lazy" decoding="async" />
              <h3 style="margin:0;" data-i18n="brand.name">THPT Phạm Hồng Thái</h3>
            </div>
            <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:0.6rem;" data-i18n="footer.desc"></p>
            <p style="font-size:0.82rem;color:var(--text-muted);margin:0;" data-i18n="footer.techNote"></p>
          </div>
          <div>
            <h4 style="margin-bottom:0.6rem;" data-i18n="footer.quickLinks">Liên kết nhanh</h4>
            <ul class="footer-links">
              <li><a href="stars.html" data-i18n="nav.constellations">Bản đồ sao</a></li>
              <li><a href="about.html" data-i18n="nav.about">Nhà trường</a></li>
              <li><a href="gallery.html" data-i18n="nav.gallery">Diện mạo</a></li>
              <li><a href="clubs.html" data-i18n="nav.clubs">Câu lạc bộ</a></li>
              <li><a href="schedule.html" data-i18n="nav.schedule">Thời khóa biểu</a></li>
              <li><a href="news.html" data-i18n="nav.news">Tin tức</a></li>
              <li><a href="game.html" data-i18n="nav.game">Trò chơi</a></li>
              <li><a href="visit.html" data-i18n="nav.visit">Liên hệ</a></li>
            </ul>
          </div>
          <div>
            <h4 style="margin-bottom:0.6rem;" data-i18n="footer.contactTitle">Thông tin liên hệ</h4>
            <ul class="footer-contact">
              <li data-i18n="footer.contactSchool">Trường THPT Phạm Hồng Thái</li>
              <li><strong data-i18n="footer.emailLabel">Email:</strong> <a href="mailto:c3phamhongthai@hanoiedu.vn">c3phamhongthai@hanoiedu.vn</a></li>
              <li><strong data-i18n="footer.addressLabel">Địa chỉ:</strong> <span data-i18n="footer.contactAddress">Số 1 phố Nguyễn Văn Ngọc, phường Giảng Võ, Hà Nội</span></li>
            </ul>
          </div>
          <div>
            <h4 style="margin-bottom:0.6rem;" data-i18n="footer.officialLinks">Cổng trường &amp; Dữ liệu gốc</h4>
            <ul class="footer-links">
              <li><a href="https://c3phamhongthai.edu.vn/vi/" target="_blank" rel="noopener noreferrer">c3phamhongthai.edu.vn/vi/</a></li>
              <li><a href="https://c3phamhongthai.edu.vn/vi/photos/" target="_blank" rel="noopener noreferrer" data-i18n="gallery.sourceLink">Mở thư viện gốc</a></li>
              <li><a href="https://c3phamhongthai.edu.vn/uploads/schedule/index.html" target="_blank" rel="noopener noreferrer">TKB Online (HK1 2026–2027)</a></li>
              <li><a href="http://thptphamhongthai.thuvien.edu.vn" target="_blank" rel="noopener noreferrer">thptphamhongthai.thuvien.edu.vn</a></li>
            </ul>
          </div>
        </div>
      </footer>`;
  }

  function bindDropdown() {
    const toggle = document.querySelector(".nav-dropdown-toggle");
    const dropdown = document.querySelector(".nav-dropdown");
    if (!toggle || !dropdown) return;
    const setOpen = (open) => {
      dropdown.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(!dropdown.classList.contains("open"));
    });
    document.addEventListener("click", (event) => {
      if (!dropdown.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
    dropdown.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  }

  function mount() {
    const active = document.body && document.body.dataset.page ? document.body.dataset.page : "";
    const headerSlot = document.getElementById("pht-header-slot");
    const footerSlot = document.getElementById("pht-footer-slot");
    if (headerSlot) headerSlot.innerHTML = header(active);
    if (footerSlot) footerSlot.innerHTML = footer();
    const authSlot = document.getElementById("pht-auth-slot");
    if (authSlot) authSlot.innerHTML = authModal();
    bindDropdown();

    // Standalone pages (gallery/game) do not load app.js: send the account button home.
    if (!document.getElementById("auth-modal")) {
      document.getElementById("account-btn")?.addEventListener("click", () => {
        window.location.href = "index.html#account";
      });
    }

    // Keep language buttons in sync with the persisted language.
    try {
      const lang = localStorage.getItem("pht_lang") || "vi";
      document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === lang);
      });
    } catch (_) {
      /* storage may be unavailable */
    }
  }

  window.PHT_LAYOUT = { header, footer, mount };

  if (document.getElementById("pht-header-slot") || document.getElementById("pht-footer-slot")) {
    mount();
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  }
})();
