// Trang "Diện mạo PHT" — thư viện album ảnh, bộ lọc, trình xem album và lightbox.
(function () {
  "use strict";

  const THEME_KEY = "pht_theme";
  const THEMES = ["deep-space", "aurora", "solar-gold", "daylight-nebula"];
  const PAGE_SIZE = 12;

  // Phân loại 30 album theo nội dung thực tế (dữ liệu gốc chỉ có 2 nhóm URL).
  const CATEGORY_BY_ID = {
    // Khuôn viên, biểu tượng và dấu ấn lịch sử
    "141": "campus",
    "140": "campus",
    "136": "campus",
    "131": "campus",
    "127": "campus",
    "124": "campus",
    // Đời sống học đường, nghi lễ và sự kiện
    "130": "activities",
    "126": "activities",
    "125": "activities",
    "123": "activities",
    "122": "activities",
    "121": "activities",
    "120": "activities",
    "119": "activities",
    "118": "activities",
    // Vinh danh và thành tích
    "143": "honors",
    "142": "honors",
    "139": "honors",
    "138": "honors",
    "137": "honors",
    "135": "honors",
    "134": "honors",
    "133": "honors",
    "132": "honors",
    "129": "honors",
    "128": "honors",
    "117": "honors",
    "115": "honors",
    "113": "honors",
    "112": "honors"
  };

  // Tên album tiếng Anh (giữ nguyên tên riêng, dịch phần mô tả).
  const EN_TITLES = {
    "143": "Honoring teachers of 2026 graduation high-achievers",
    "142": "2026 graduation exam high-achievers",
    "141": "Martyr Đinh Mai Huy (1963–1985)",
    "140": "50 years through history",
    "139": "Top results in international certificate exams",
    "138": "First prizes — 2025–2026 cluster gifted exam",
    "137": "Outstanding individuals honored by the City Chairman, 2023–2025",
    "136": "School logo launch — 50th anniversary, 1976–2026",
    "135": "Teachers with top-scoring students, 2025 graduation exam",
    "134": "Perfect-score students, 2025 graduation exam",
    "133": "Shining stars of the 2024–2025 gifted exam season",
    "132": "Grade 12 gifted exam winners, 2024–2025",
    "131": "PHT school uniform",
    "130": "Ba Đình–Tây Hồ cluster teaching contest",
    "129": "Student science & technology research contest, 2024–2025",
    "128": "Hanoi Chairman's commendation, 2024",
    "127": "Beauty of Phạm Hồng Thái 2024",
    "126": "Grade 12 boys' mini football, 2024",
    "125": "National defense training — military life experience, 2024",
    "124": "Incense ceremony at Martyr Phạm Hồng Thái memorial",
    "123": "Honoring K45 — classes D1–D2",
    "122": "Honoring K45 — classes D7–D9",
    "121": "Honoring K45 — classes D4–D6",
    "120": "Honoring K45 — classes A1–A6 & D3",
    "119": "Party membership ceremony for 18-year-old students",
    "118": "Station 18 — Prom Night, K45",
    "117": "Ba Đình–Tây Hồ cluster honors, 2024",
    "115": "Science & technology awards 2023",
    "113": "City-level gifted students 2023",
    "112": "Commendation"
  };

  const ESC_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);

  const data = window.PHT_GALLERY || null;
  const base = data && data.base ? data.base : "https://c3phamhongthai.edu.vn";
  const albums = Array.isArray(data && data.albums) ? data.albums.map(normalizeAlbum) : [];

  const state = {
    filter: "all",
    query: "",
    visible: PAGE_SIZE,
    album: null,
    photoIndex: 0
  };

  let lastFocus = null;

  function absUrl(url) {
    if (!url) return "";
    return /^https?:\/\//i.test(url) ? url : base + url;
  }

  function normalizeAlbum(album, index) {
    const images = Array.isArray(album.images) ? album.images.map(absUrl) : [];
    const id = String(album.id || index);
    return {
      id,
      rawTitle: album.title || "",
      cat: CATEGORY_BY_ID[id] || (album.cat === "honors" ? "honors" : "activities"),
      year: album.year || "",
      href: (album.href || (data && data.source) || "https://c3phamhongthai.edu.vn/vi/photos/").replace(
        /(\/vi\/photos\/)\/+/g,
        "$1"
      ),
      cover: absUrl(album.thumb) || images[0] || "",
      images
    };
  }

  const t = (key, vars) => (window.PHT_I18N_API ? window.PHT_I18N_API.t(key, vars) : key);
  const currentLang = () => (window.PHT_I18N_API ? window.PHT_I18N_API.getLanguage() : "vi");
  const titleOf = (album) => (currentLang() === "en" ? EN_TITLES[album.id] || album.rawTitle : album.rawTitle);
  const catKey = (album) => "gallery.cat" + album.cat.charAt(0).toUpperCase() + album.cat.slice(1);
  const metaKey = (base, count) => `${base}${count === 1 ? "One" : ""}`;

  function statusText(albumsCount, photosCount) {
    const albumUnit = t(albumsCount === 1 ? "gallery.unitAlbum" : "gallery.unitAlbums");
    const photoUnit = t(photosCount === 1 ? "gallery.unitPhoto" : "gallery.unitPhotos");
    return `${albumsCount} ${albumUnit} • ${photosCount} ${photoUnit}`;
  }

  function fold(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }

  const el = {};

  function cacheEls() {
    el.shell = document.querySelector(".app-shell");
    el.statAlbums = document.getElementById("gallery-stat-albums");
    el.statPhotos = document.getElementById("gallery-stat-photos");
    el.featureImg = document.getElementById("gallery-feature-img");
    el.featureFallback = document.getElementById("gallery-feature-fallback");
    el.featureTitle = document.getElementById("gallery-feature-title");
    el.featureMeta = document.getElementById("gallery-feature-meta");
    el.featureBtn = document.getElementById("gallery-feature-open");
    el.search = document.getElementById("gallery-search");
    el.clear = document.getElementById("gallery-search-clear");
    el.filters = document.getElementById("gallery-filters");
    el.status = document.getElementById("gallery-status");
    el.grid = document.getElementById("gallery-grid");
    el.empty = document.getElementById("gallery-empty");
    el.reset = document.getElementById("gallery-reset");
    el.moreWrap = document.getElementById("gallery-more-wrap");
    el.loadMore = document.getElementById("gallery-load-more");
    el.viewer = document.getElementById("gallery-viewer");
    el.viewerCat = document.getElementById("gallery-viewer-cat");
    el.viewerTitle = document.getElementById("gallery-viewer-title");
    el.viewerMeta = document.getElementById("gallery-viewer-meta");
    el.viewerGrid = document.getElementById("gallery-viewer-grid");
    el.viewerBody = document.getElementById("gallery-viewer-body");
    el.viewerSource = document.getElementById("gallery-viewer-source");
    el.viewerClose = document.getElementById("gallery-viewer-close");
    el.lightbox = document.getElementById("photo-lightbox");
    el.lightboxClose = document.getElementById("gallery-lightbox-close");
    el.photoImg = document.getElementById("gallery-photo-img");
    el.photoFallback = document.getElementById("gallery-photo-fallback");
    el.photoCaption = document.getElementById("gallery-photo-caption");
    el.photoCounter = document.getElementById("gallery-photo-counter");
    el.photoPrev = document.getElementById("gallery-photo-prev");
    el.photoNext = document.getElementById("gallery-photo-next");
  }

  // -------------------- Shell (theme, language, mobile nav) --------------------
  function applyTheme(themeId) {
    const next = THEMES.includes(themeId) ? themeId : "deep-space";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      /* ignore storage failures */
    }
    const selector = document.getElementById("theme-select");
    if (selector) selector.value = next;
    window.dispatchEvent(new CustomEvent("pht:themechange", { detail: { theme: next } }));
  }

  function bindShell() {
    const selector = document.getElementById("theme-select");
    selector?.addEventListener("change", (event) => applyTheme(event.target.value));

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = btn.getAttribute("data-lang-btn");
        if (window.PHT_I18N_API) window.PHT_I18N_API.setLanguage(next);
      });
    });

    const navBtn = document.getElementById("mobile-menu-btn");
    const mainNav = document.getElementById("main-nav");
    navBtn?.addEventListener("click", () => mainNav?.classList.toggle("open"));
    mainNav?.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mainNav.classList.remove("open"));
    });
  }

  // -------------------- Album list --------------------
  function filteredAlbums() {
    const query = fold(state.query.trim());
    return albums.filter((album) => {
      if (state.filter !== "all" && album.cat !== state.filter) return false;
      if (!query) return true;
      const haystack = fold(
        [album.rawTitle, EN_TITLES[album.id] || "", t(catKey(album)), album.year].join(" ")
      );
      return haystack.includes(query);
    });
  }

  function updateCounts() {
    document.querySelectorAll("[data-count]").forEach((node) => {
      const key = node.getAttribute("data-count");
      const count = key === "all" ? albums.length : albums.filter((album) => album.cat === key).length;
      node.textContent = String(count);
    });
  }

  function cardHTML(album) {
    return `<article class="album-card card">
      <button type="button" class="album-card-btn" data-album-id="${esc(album.id)}" aria-haspopup="dialog">
        <span class="album-cover">
          <img src="${esc(album.cover)}" alt="${esc(titleOf(album))}" width="500" height="350" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
          <span class="album-cover-fallback" aria-hidden="true" hidden>✦</span>
          <span class="album-cat album-cat-${esc(album.cat)}">${esc(t(catKey(album)))}</span>
          <span class="album-count">${esc(t(metaKey("gallery.albumMeta", album.images.length), { count: album.images.length }))}</span>
        </span>
        <span class="album-body">
          <span class="album-title">${esc(titleOf(album))}</span>
          <span class="album-foot">
            <span>${esc(album.year)}</span>
            <span class="album-cta">${esc(t("gallery.viewAlbum"))}</span>
            <span aria-hidden="true">→</span>
          </span>
        </span>
      </button>
    </article>`;
  }

  function renderAlbums() {
    const list = filteredAlbums();
    if (state.visible > list.length) state.visible = Math.max(PAGE_SIZE, list.length);

    const shown = list.slice(0, state.visible);
    el.grid.innerHTML = shown.map(cardHTML).join("");
    el.grid.setAttribute("aria-busy", "false");

    const photoTotal = list.reduce((sum, album) => sum + album.images.length, 0);
    el.status.textContent = statusText(list.length, photoTotal);
    el.empty.hidden = list.length !== 0;

    const remaining = list.length - shown.length;
    el.moreWrap.hidden = remaining <= 0;
    if (remaining > 0) {
      el.loadMore.textContent = t("gallery.loadMoreCount", { count: Math.min(PAGE_SIZE, remaining) });
    }
  }

  function renderFeature() {
    const album = albums[0];
    if (!album) return;
    el.featureTitle.textContent = titleOf(album);
    el.featureMeta.textContent = t(metaKey("gallery.featureMeta", album.images.length), {
      count: album.images.length,
      cat: t(catKey(album))
    });
    el.featureBtn.setAttribute("data-album-id", album.id);
    el.featureImg.alt = titleOf(album);
    if (el.featureImg.getAttribute("src") !== album.cover) {
      el.featureFallback.hidden = true;
      el.featureImg.hidden = false;
      el.featureImg.src = album.cover;
    }
  }

  // -------------------- Album viewer --------------------
  function photoTileHTML(album, src, index) {
    return `<button type="button" class="gallery-photo" data-photo-index="${index}">
      <img src="${esc(src)}" alt="${esc(t("gallery.photoAlt", { title: titleOf(album), index: index + 1 }))}" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
      <span class="gallery-photo-fallback" hidden>${esc(t("gallery.imageErrorShort"))}</span>
    </button>`;
  }

  function updateViewerLabels() {
    const album = state.album;
    if (!album) return;
    el.viewerCat.textContent = t(catKey(album));
    el.viewerTitle.textContent = titleOf(album);
    el.viewerMeta.textContent = t(metaKey("gallery.viewerMeta", album.images.length), {
      count: album.images.length,
      cat: t(catKey(album))
    });
    el.viewerSource.href = album.href;
  }

  function openAlbum(id) {
    const album = albums.find((item) => item.id === String(id));
    if (!album) return;

    state.album = album;
    state.photoIndex = 0;
    lastFocus = document.activeElement;

    updateViewerLabels();
    el.viewerGrid.innerHTML = album.images.map((src, index) => photoTileHTML(album, src, index)).join("");
    if (el.viewerBody) el.viewerBody.scrollTop = 0;
    el.viewer.hidden = false;
    el.lightbox.hidden = true;
    el.shell?.setAttribute("inert", "");
    document.body.classList.add("gallery-locked");
    el.viewerClose.focus();
  }

  function closeAlbum() {
    el.lightbox.hidden = true;
    el.viewer.hidden = true;
    el.viewerGrid.innerHTML = "";
    el.shell?.removeAttribute("inert");
    document.body.classList.remove("gallery-locked");
    state.album = null;
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  // -------------------- Lightbox --------------------
  function updatePhoto() {
    const album = state.album;
    if (!album || !album.images.length) return;

    const index = state.photoIndex;
    el.photoCounter.textContent = t("gallery.photoOf", { index: index + 1, total: album.images.length });
    el.photoCaption.textContent = titleOf(album);
    el.photoImg.alt = t("gallery.photoAlt", { title: titleOf(album), index: index + 1 });
    el.photoImg.hidden = false;
    el.photoFallback.hidden = true;
    el.photoImg.src = album.images[index];
  }

  function openPhoto(index) {
    if (!state.album) return;
    state.photoIndex = index;
    el.lightbox.hidden = false;
    updatePhoto();
    el.lightboxClose.focus();
  }

  function closePhoto() {
    if (el.lightbox.hidden) return;
    el.lightbox.hidden = true;
    el.photoImg.removeAttribute("src");
    const active = el.viewerGrid.querySelector(`[data-photo-index="${state.photoIndex}"]`);
    if (active) active.focus();
  }

  function stepPhoto(direction) {
    const album = state.album;
    if (!album || !album.images.length) return;
    const total = album.images.length;
    state.photoIndex = (state.photoIndex + direction + total) % total;
    updatePhoto();
  }

  function trapFocus(event, root) {
    const focusables = Array.from(
      root.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((node) => node.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function onKeydown(event) {
    if (!el.lightbox.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        closePhoto();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepPhoto(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepPhoto(1);
      } else if (event.key === "Tab") {
        trapFocus(event, el.lightbox.querySelector(".gallery-lightbox-inner"));
      }
      return;
    }

    if (!el.viewer.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeAlbum();
      } else if (event.key === "Tab") {
        trapFocus(event, el.viewer);
      }
    }
  }

  // -------------------- Events --------------------
  function bindEvents() {
    el.search.addEventListener("input", () => {
      state.query = el.search.value;
      state.visible = PAGE_SIZE;
      el.clear.hidden = !state.query;
      renderAlbums();
    });

    el.clear.addEventListener("click", () => {
      el.search.value = "";
      state.query = "";
      state.visible = PAGE_SIZE;
      el.clear.hidden = true;
      renderAlbums();
      el.search.focus();
    });

    el.filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      state.filter = button.getAttribute("data-filter");
      state.visible = PAGE_SIZE;
      el.filters.querySelectorAll("[data-filter]").forEach((node) => {
        const active = node === button;
        node.classList.toggle("active", active);
        node.setAttribute("aria-pressed", String(active));
      });
      renderAlbums();
    });

    el.reset.addEventListener("click", () => {
      state.filter = "all";
      state.query = "";
      state.visible = PAGE_SIZE;
      el.search.value = "";
      el.clear.hidden = true;
      el.filters.querySelectorAll("[data-filter]").forEach((node) => {
        const active = node.getAttribute("data-filter") === "all";
        node.classList.toggle("active", active);
        node.setAttribute("aria-pressed", String(active));
      });
      renderAlbums();
    });

    el.grid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-album-id]");
      if (button) openAlbum(button.getAttribute("data-album-id"));
    });

    el.featureBtn.addEventListener("click", () => {
      const id = el.featureBtn.getAttribute("data-album-id");
      if (id) openAlbum(id);
    });

    el.loadMore.addEventListener("click", () => {
      state.visible += PAGE_SIZE;
      renderAlbums();
    });

    el.viewerGrid.addEventListener("click", (event) => {
      const tile = event.target.closest("[data-photo-index]");
      if (tile) openPhoto(Number(tile.getAttribute("data-photo-index")));
    });

    el.viewerClose.addEventListener("click", closeAlbum);
    el.viewer.querySelector("[data-viewer-close]")?.addEventListener("click", closeAlbum);

    el.lightboxClose.addEventListener("click", closePhoto);
    el.lightbox.querySelector("[data-lightbox-close]")?.addEventListener("click", closePhoto);
    el.photoPrev.addEventListener("click", () => stepPhoto(-1));
    el.photoNext.addEventListener("click", () => stepPhoto(1));

    el.photoImg.addEventListener("load", () => {
      el.photoFallback.hidden = true;
      el.photoImg.hidden = false;
    });
    el.photoImg.addEventListener("error", () => {
      el.photoImg.hidden = true;
      el.photoFallback.hidden = false;
    });

    // Ảnh lỗi trong lưới album: hiện ô thay thế thay vì biểu tượng ảnh vỡ.
    el.grid.addEventListener(
      "error",
      (event) => {
        const img = event.target;
        if (!(img instanceof HTMLImageElement)) return;
        img.hidden = true;
        const fallback = img.parentElement?.querySelector(".album-cover-fallback");
        if (fallback) fallback.hidden = false;
      },
      true
    );

    el.viewerGrid.addEventListener(
      "error",
      (event) => {
        const img = event.target;
        if (!(img instanceof HTMLImageElement)) return;
        img.hidden = true;
        const fallback = img.parentElement?.querySelector(".gallery-photo-fallback");
        if (fallback) fallback.hidden = false;
      },
      true
    );

    el.featureImg.addEventListener("error", () => {
      el.featureImg.hidden = true;
      el.featureFallback.hidden = false;
    });

    document.addEventListener("keydown", onKeydown);

    window.addEventListener("pht:langchange", () => {
      document.title = t("gallery.pageTitle");
      renderFeature();
      updateCounts();
      renderAlbums();
      if (state.album) {
        updateViewerLabels();
        if (!el.lightbox.hidden) updatePhoto();
      }
    });
  }

  // -------------------- Init --------------------
  function init() {
    cacheEls();
    bindShell();
    window.PHT_I18N_API?.applyDomTranslations();
    document.title = t("gallery.pageTitle");

    const savedTheme = localStorage.getItem(THEME_KEY) || "deep-space";
    applyTheme(savedTheme);

    bindEvents();

    if (albums.length) {
      el.statAlbums.textContent = String(albums.length);
      el.statPhotos.textContent = String(albums.reduce((sum, album) => sum + album.images.length, 0));
      updateCounts();
      renderFeature();
      renderAlbums();

      // Photo strips on the category pages link here as gallery.html#album-<id>.
      const openFromHash = () => {
        const match = /^#album-(\d+)$/.exec(window.location.hash || "");
        if (match) openAlbum(match[1]);
      };
      openFromHash();
      window.addEventListener("hashchange", openFromHash);
    } else {
      el.status.textContent = t("gallery.loadError");
      el.empty.hidden = false;
      el.moreWrap.hidden = true;
      el.grid.setAttribute("aria-busy", "false");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
