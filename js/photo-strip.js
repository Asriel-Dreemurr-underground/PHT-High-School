// Renders curated photo strips on category pages and links each tile to its album in the gallery.
(function () {
  "use strict";

  function currentLang() {
    return window.PHT_I18N_API ? window.PHT_I18N_API.getLanguage() : "vi";
  }

  function t(key, fallback) {
    return window.PHT_I18N_API ? window.PHT_I18N_API.t(key) : fallback;
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function absUrl(url) {
    if (!url) return "";
    return /^https?:\/\//i.test(url) ? url : (window.PHT_GALLERY?.base || "https://c3phamhongthai.edu.vn") + url;
  }

  function resolve(item) {
    const data = window.PHT_GALLERY;
    if (!data || !Array.isArray(data.albums)) return null;
    const album = data.albums.find((a) => String(a.id) === String(item.album));
    if (!album) return null;
    const path = album.images[item.index] || album.images[0];
    const src = absUrl(path || album.thumb);
    if (!src) return null;
    return { album, src };
  }

  function tileHTML(item, index) {
    const found = resolve(item);
    if (!found) return "";
    const caption = item.caption && item.caption[currentLang()] ? item.caption[currentLang()] : (item.caption?.vi || found.album.title);
    const href = `gallery.html#album-${esc(found.album.id)}`;
    return `<a class="photo-tile" data-reveal href="${href}" aria-label="${esc(t("gallery.viewAlbum", "Xem album"))}: ${esc(caption)}">
      <span class="photo-tile-media">
        <img src="${esc(found.src)}" alt="${esc(caption)}" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-fade />
        <span class="photo-tile-fallback" aria-hidden="true" hidden>✦</span>
        <span class="photo-tile-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
      </span>
      <span class="photo-tile-caption">${esc(caption)}</span>
    </a>`;
  }

  function render(container) {
    const key = container.getAttribute("data-photo-strip");
    const limit = Number(container.getAttribute("data-photo-limit")) || 0;
    const items = window.PHT_PHOTOS && window.PHT_PHOTOS[key];
    if (!Array.isArray(items)) {
      container.hidden = true;
      return;
    }
    const chosen = limit > 0 ? items.slice(0, limit) : items;
    container.innerHTML = chosen.map(tileHTML).join("");

    container.querySelectorAll("img").forEach((img) => {
      img.addEventListener("error", () => {
        img.hidden = true;
        const fallback = img.parentElement.querySelector(".photo-tile-fallback");
        if (fallback) fallback.hidden = false;
      });
    });
  }

  function init() {
    document.querySelectorAll("[data-photo-strip]").forEach(render);
    window.addEventListener("pht:langchange", () => {
      document.querySelectorAll("[data-photo-strip]").forEach(render);
    });
  }

  window.PHT_PHOTO_STRIP = { init, render };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
