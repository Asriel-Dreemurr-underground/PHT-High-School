// Bản đồ Chòm sao Tương tác, Quỹ đạo Kỷ niệm (kèm bầu trời sao trực quan) & Trắc nghiệm Chòm sao
(function () {
  let activeConstellationId = "polaris";
  let currentWishes = [];
  let highlightedWishId = null;
  let quizIndex = 0;
  let quizScores = {};

  // Trạng thái thu phóng / kéo bản đồ sao
  const SKY_BASE_W = 600;
  const SKY_BASE_H = 400;
  const SKY_MIN_ZOOM = 1;
  const SKY_MAX_ZOOM = 4;
  let skyZoom = 1;
  let skyViewX = 0;
  let skyViewY = 0;
  let skyZoomReady = false;
  let skyPointers = new Map();
  let skyPan = null;
  let skyPinch = null;
  let skySuppressClick = false;
  let skySuppressTimer = 0;

  function getLang() {
    return window.PHT_I18N_API.getLanguage();
  }

  function t(key, vars) {
    return window.PHT_I18N_API.t(key, vars);
  }

  function getConstellationById(id) {
    return (
      window.PHT_DATA.constellations.find((c) => c.id === id) ||
      window.PHT_DATA.constellations[0]
    );
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Deterministic pseudo-position from wish id for stars without explicit x/y (e.g., Firestore docs)
  function getStarCoords(wish, index) {
    if (typeof wish.x === "number" && typeof wish.y === "number") {
      return { x: wish.x, y: wish.y };
    }
    let hash = 0;
    const str = String(wish.id || index);
    for (let i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) % 10000;
    }
    const x = 10 + (hash % 80);
    const y = 16 + ((Math.floor(hash / 7) + index * 19) % 68);
    return { x, y };
  }

  // Giữ tên sao luôn đọc được ở mọi kích thước: bù lại tỉ lệ phóng của viewBox SVG
  function updateSkyLabelScale() {
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    const width = svg.getBoundingClientRect().width;
    if (!width) return;
    const viewW =
      (svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width) || SKY_BASE_W;
    const scale = width / viewW;
    svg.style.setProperty("--star-label-size", `${(12 / scale).toFixed(2)}px`);
    svg.style.setProperty("--star-label-stroke", `${(3.5 / scale).toFixed(2)}px`);
  }

  // -------------------- Thu phóng & kéo bản đồ sao --------------------
  function clampSky(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function clearSkyLabels() {
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    svg.querySelectorAll(".star-node.label-visible").forEach((node) => {
      node.classList.remove("label-visible");
    });
  }

  // Đặt tên sao về phía còn trống trong khung nhìn hiện tại (nhất là khi đã thu phóng)
  function placeSkyLabel(node) {
    const svg = document.getElementById("constellation-svg");
    const text = node && node.querySelector(".star-label");
    const core = node && node.querySelector(".star-core");
    if (!svg || !text || !core || !svg.viewBox || !svg.viewBox.baseVal) return;
    const vb = svg.viewBox.baseVal;
    if (!vb.width || !vb.height) return;

    const sx = Number(core.getAttribute("cx"));
    const sy = Number(core.getAttribute("cy"));
    const sr = Number(core.getAttribute("r")) || 4;
    let width = 0;
    let height = 0;
    try {
      const box = text.getBBox();
      width = box.width;
      height = box.height;
    } catch (err) {
      width = 0;
    }
    if (!width) width = text.textContent.length * 7;
    if (!height) height = 10;

    const pad = 8;
    const padY = 4;
    const gap = Math.max(sr + 7, 11);
    const leftEdge = vb.x + pad;
    const rightEdge = vb.x + vb.width - pad;
    const topEdge = vb.y + padY;
    const bottomEdge = vb.y + vb.height - padY;
    const startX = sx + gap;
    const endX = sx - gap;
    const fitsStart = startX + width <= rightEdge;
    const fitsEnd = endX - width >= leftEdge;

    let anchor = "start";
    let x = startX;
    if (!fitsStart && fitsEnd) {
      anchor = "end";
      x = endX;
    } else if (!fitsStart && !fitsEnd) {
      // Không đủ chỗ cả hai bên: chọn bên rộng hơn và kẹp nhãn vào trong khung
      if (sx - leftEdge > rightEdge - sx) {
        anchor = "end";
        x = endX;
      }
    }

    if (anchor === "end") {
      x = Math.min(Math.max(x, leftEdge + width), rightEdge);
    } else {
      x = Math.max(Math.min(x, rightEdge - width), leftEdge);
    }

    // Kẹp nhãn theo chiều dọc để không bị cắt ở mép trên/dưới khung nhìn
    let y = sy;
    if (y + height / 2 > bottomEdge) y = bottomEdge - height / 2;
    if (y - height / 2 < topEdge) y = topEdge + height / 2;

    text.setAttribute("text-anchor", anchor);
    text.setAttribute("x", x.toFixed(1));
    text.setAttribute("y", y.toFixed(1));
  }

  function refreshVisibleSkyLabels() {
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    svg
      .querySelectorAll(".star-node.label-visible, .star-node:hover, .star-node:focus")
      .forEach(placeSkyLabel);
  }

  function applySkyView() {
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    skyZoom = clampSky(skyZoom, SKY_MIN_ZOOM, SKY_MAX_ZOOM);
    const vw = SKY_BASE_W / skyZoom;
    const vh = SKY_BASE_H / skyZoom;
    skyViewX = clampSky(skyViewX, 0, SKY_BASE_W - vw);
    skyViewY = clampSky(skyViewY, 0, SKY_BASE_H - vh);
    svg.setAttribute(
      "viewBox",
      `${skyViewX.toFixed(2)} ${skyViewY.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`
    );
    const zoomed = skyZoom > SKY_MIN_ZOOM + 0.001;
    svg.classList.toggle("is-zoomed", zoomed);
    svg.closest(".sky-stage")?.classList.toggle("is-zoomed", zoomed);

    const inBtn = document.getElementById("sky-zoom-in");
    const outBtn = document.getElementById("sky-zoom-out");
    const resetBtn = document.getElementById("sky-zoom-reset");
    if (inBtn) inBtn.disabled = skyZoom >= SKY_MAX_ZOOM - 0.001;
    if (outBtn) outBtn.disabled = skyZoom <= SKY_MIN_ZOOM + 0.001;
    if (resetBtn) {
      const pct = Math.round(skyZoom * 100);
      const resetLabel = t("sky.zoomResetValue", { value: pct });
      resetBtn.textContent = `${pct}%`;
      resetBtn.setAttribute("aria-label", resetLabel);
      resetBtn.setAttribute("title", resetLabel);
    }

    updateSkyLabelScale();
    refreshVisibleSkyLabels();
  }

  function zoomSkyTo(nextZoom, clientX, clientY) {
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    const target = clampSky(nextZoom, SKY_MIN_ZOOM, SKY_MAX_ZOOM);
    if (Math.abs(target - skyZoom) < 0.0005) return;

    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      skyZoom = target;
      applySkyView();
      return;
    }

    // Giữ nguyên điểm dưới con trỏ khi phóng to/thu nhỏ
    const vw = SKY_BASE_W / skyZoom;
    const vh = SKY_BASE_H / skyZoom;
    const px = skyViewX + ((clientX - rect.left) / rect.width) * vw;
    const py = skyViewY + ((clientY - rect.top) / rect.height) * vh;
    const ratio = skyZoom / target;
    skyViewX = px - (px - skyViewX) * ratio;
    skyViewY = py - (py - skyViewY) * ratio;
    skyZoom = target;
    clearSkyLabels();
    applySkyView();
  }

  function zoomSkyBy(factor) {
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    zoomSkyTo(skyZoom * factor, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  function resetSkyZoom() {
    skyZoom = SKY_MIN_ZOOM;
    skyViewX = 0;
    skyViewY = 0;
    clearSkyLabels();
    applySkyView();
  }

  function onSkyWheel(event) {
    // Giữ nguyên zoom trang khi người dùng giữ Ctrl/Cmd
    if (event.ctrlKey || event.metaKey || !event.deltaY) return;
    event.preventDefault();
    zoomSkyTo(skyZoom * Math.exp(-event.deltaY * 0.0015), event.clientX, event.clientY);
  }

  function onSkyDoubleClick(event) {
    // Nhấp đúp trên nền bản đồ để phóng to (trên cảm ứng: chạm hai lần)
    if (event.target && event.target.closest && event.target.closest(".star-node")) return;
    event.preventDefault();
    zoomSkyTo(skyZoom * 1.8, event.clientX, event.clientY);
  }

  function onSkyPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    skyPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    skySuppressClick = false;
    window.clearTimeout(skySuppressTimer);
    if (skyPointers.size > 1) {
      beginSkyPinch();
      return;
    }
    skyPinch = null;
    skyPan = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      viewX: skyViewX,
      viewY: skyViewY,
      moved: false
    };
  }

  function beginSkyPinch() {
    const svg = document.getElementById("constellation-svg");
    if (!svg || skyPointers.size !== 2) return;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pts = [...skyPointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (!dist) return;
    const midX = (pts[0].x + pts[1].x) / 2;
    const midY = (pts[0].y + pts[1].y) / 2;
    const vw = SKY_BASE_W / skyZoom;
    const vh = SKY_BASE_H / skyZoom;
    skyPinch = {
      startDist: dist,
      startZoom: skyZoom,
      rect,
      anchorX: skyViewX + ((midX - rect.left) / rect.width) * vw,
      anchorY: skyViewY + ((midY - rect.top) / rect.height) * vh
    };
    skyPan = null;
    skySuppressClick = true;
    window.clearTimeout(skySuppressTimer);
    clearSkyLabels();
  }

  function moveSkyPinch() {
    if (!skyPinch || skyPointers.size < 2) return;
    const pts = [...skyPointers.values()];
    const dist =
      Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || skyPinch.startDist;
    const midX = (pts[0].x + pts[1].x) / 2;
    const midY = (pts[0].y + pts[1].y) / 2;
    const rect = skyPinch.rect;
    if (!rect.width || !rect.height) return;
    skyZoom = clampSky(
      skyPinch.startZoom * (dist / skyPinch.startDist),
      SKY_MIN_ZOOM,
      SKY_MAX_ZOOM
    );
    const vw = SKY_BASE_W / skyZoom;
    const vh = SKY_BASE_H / skyZoom;
    skyViewX = skyPinch.anchorX - ((midX - rect.left) / rect.width) * vw;
    skyViewY = skyPinch.anchorY - ((midY - rect.top) / rect.height) * vh;
    applySkyView();
  }

  function onSkyPointerMove(event) {
    if (!skyPointers.has(event.pointerId)) return;
    skyPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (skyPinch) {
      moveSkyPinch();
      event.preventDefault();
      return;
    }

    if (!skyPan || skyPan.id !== event.pointerId || skyZoom <= SKY_MIN_ZOOM + 0.001) return;

    const dx = event.clientX - skyPan.startX;
    const dy = event.clientY - skyPan.startY;
    if (!skyPan.moved && Math.hypot(dx, dy) < 4) return;

    const svg = document.getElementById("constellation-svg");
    if (!skyPan.moved) {
      skyPan.moved = true;
      skySuppressClick = true;
      clearSkyLabels();
      try {
        svg.setPointerCapture(event.pointerId);
      } catch (err) {
        /* một số trình duyệt từ chối pointer capture */
      }
    }

    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const vw = SKY_BASE_W / skyZoom;
    const vh = SKY_BASE_H / skyZoom;
    svg.classList.add("is-panning");
    skyViewX = skyPan.viewX - (dx / rect.width) * vw;
    skyViewY = skyPan.viewY - (dy / rect.height) * vh;
    applySkyView();
    event.preventDefault();
  }

  function onSkyPointerUp(event) {
    skyPointers.delete(event.pointerId);
    const svg = document.getElementById("constellation-svg");
    if (skyPinch) {
      skyPinch = null;
      skyPan = null;
      svg?.classList.remove("is-panning");
      window.clearTimeout(skySuppressTimer);
      skySuppressTimer = window.setTimeout(() => {
        skySuppressClick = false;
      }, 420);
      return;
    }
    if (!skyPan || skyPan.id !== event.pointerId) return;
    if (svg) {
      svg.classList.remove("is-panning");
      try {
        svg.releasePointerCapture(event.pointerId);
      } catch (err) {
        /* ignore */
      }
    }
    if (skyPan.moved) {
      // Chặn cú click phát sinh sau khi kéo bản đồ
      window.clearTimeout(skySuppressTimer);
      skySuppressTimer = window.setTimeout(() => {
        skySuppressClick = false;
      }, 420);
    }
    skyPan = null;
  }

  function onSkyClickCapture(event) {
    if (!skySuppressClick) return;
    event.preventDefault();
    event.stopPropagation();
    skySuppressClick = false;
  }

  function setupSkyZoom() {
    if (skyZoomReady) return;
    const svg = document.getElementById("constellation-svg");
    if (!svg) return;
    skyZoomReady = true;
    svg.addEventListener("wheel", onSkyWheel, { passive: false });
    svg.addEventListener("dblclick", onSkyDoubleClick);
    svg.addEventListener("pointerdown", onSkyPointerDown);
    svg.addEventListener("pointermove", onSkyPointerMove);
    svg.addEventListener("pointerup", onSkyPointerUp);
    svg.addEventListener("pointercancel", onSkyPointerUp);
    svg.addEventListener("click", onSkyClickCapture, true);
    document.getElementById("sky-zoom-in")?.addEventListener("click", () => zoomSkyBy(1.6));
    document.getElementById("sky-zoom-out")?.addEventListener("click", () => zoomSkyBy(1 / 1.6));
    document.getElementById("sky-zoom-reset")?.addEventListener("click", resetSkyZoom);
    applySkyView();
  }

  function renderSkyMap() {
    const svg = document.getElementById("constellation-svg");
    const pillsEl = document.getElementById("constellation-pills");
    if (!svg || !pillsEl) return;

    const lang = getLang();
    const list = window.PHT_DATA.constellations;

    pillsEl.innerHTML = "";
    list.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill-btn" + (c.id === activeConstellationId ? " active" : "");
      btn.textContent = c.name[lang].split("•")[0].trim();
      btn.addEventListener("click", () => selectConstellation(c.id));
      pillsEl.appendChild(btn);
    });

    const ns = "http://www.w3.org/2000/svg";
    svg.innerHTML = "";

    list.forEach((c) => {
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "constellation-group" + (c.id === activeConstellationId ? " active" : ""));
      g.setAttribute("data-constellation", c.id);

      c.lines.forEach(([a, b]) => {
        const sa = c.stars[a];
        const sb = c.stars[b];
        const line = document.createElementNS(ns, "line");
        line.setAttribute("class", "constellation-line");
        line.setAttribute("x1", sa.x);
        line.setAttribute("y1", sa.y);
        line.setAttribute("x2", sb.x);
        line.setAttribute("y2", sb.y);
        g.appendChild(line);
      });

      c.stars.forEach((star) => {
        const node = document.createElementNS(ns, "g");
        node.setAttribute("class", "star-node");
        node.setAttribute("role", "button");
        node.setAttribute("tabindex", "0");
        node.setAttribute("aria-label", `${c.name[lang]} - ${star.label}`);

        const hit = document.createElementNS(ns, "circle");
        hit.setAttribute("class", "star-hit");
        hit.setAttribute("cx", star.x);
        hit.setAttribute("cy", star.y);
        hit.setAttribute("r", Math.max(star.r * 2.4, 12));

        const halo = document.createElementNS(ns, "circle");
        halo.setAttribute("class", "star-halo");
        halo.setAttribute("cx", star.x);
        halo.setAttribute("cy", star.y);
        halo.setAttribute("r", star.r * 2.3);

        const core = document.createElementNS(ns, "circle");
        core.setAttribute("class", "star-core");
        core.setAttribute("cx", star.x);
        core.setAttribute("cy", star.y);
        core.setAttribute("r", star.r);

        // Tên sao chỉ hiện khi rê chuột (hoặc focus bàn phím), tránh rối bố cục
        const text = document.createElementNS(ns, "text");
        const labelOnLeft = star.x > 430;
        text.setAttribute("class", "star-label");
        text.setAttribute("x", labelOnLeft ? star.x - star.r - 7 : star.x + star.r + 7);
        text.setAttribute("y", star.y);
        text.setAttribute("dominant-baseline", "middle");
        text.setAttribute("text-anchor", labelOnLeft ? "end" : "start");
        text.setAttribute("aria-hidden", "true");
        text.textContent = star.label;

        node.appendChild(hit);
        node.appendChild(halo);
        node.appendChild(core);
        node.appendChild(text);

        const activate = () => selectConstellation(c.id);
        const showLabel = () => {
          placeSkyLabel(node);
          node.classList.add("label-visible");
        };
        const hideLabel = () => node.classList.remove("label-visible");
        node.addEventListener("pointerenter", showLabel);
        node.addEventListener("pointerleave", hideLabel);
        node.addEventListener("focus", showLabel);
        node.addEventListener("blur", hideLabel);
        node.addEventListener("click", activate);
        node.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            activate();
          }
        });

        g.appendChild(node);
      });

      svg.appendChild(g);
    });

    applySkyView();
    renderConstellationDetail();
  }

  function renderConstellationDetail() {
    const detailEl = document.getElementById("constellation-detail");
    if (!detailEl) return;

    const lang = getLang();
    const c = getConstellationById(activeConstellationId);
    const user = window.PHT_APP && window.PHT_APP.getCurrentUser();
    const isFav = user && user.favoriteConstellation === c.id;

    const linkedClubs = window.PHT_DATA.clubs.filter((club) =>
      c.linkedClubIds.includes(club.id)
    );

    detailEl.innerHTML = `
      <span class="badge badge-accent">${c.pillar[lang]}</span>
      <h3 style="margin-top:0.65rem;margin-bottom:0.5rem;">${c.name[lang]}</h3>
      <p style="color:var(--text-secondary);margin-bottom:1rem;">${c.lore[lang]}</p>
      <div style="margin-bottom:1.1rem;">
        <div style="font-size:0.84rem;font-weight:700;color:var(--text-muted);margin-bottom:0.45rem;">
          ${t("constellations.linkedClubs")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          ${linkedClubs
            .map(
              (club) =>
                `<button type="button" class="badge" data-jump-club="${club.id}" style="cursor:pointer;">${club.icon} ${club.name[lang]}</button>`
            )
            .join("")}
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.6rem;">
        <button type="button" id="set-fav-constellation-btn" class="btn ${isFav ? "btn-primary" : "btn-secondary"} btn-sm">
          ${isFav ? t("constellations.isFavorite") : t("constellations.setFavorite")}
        </button>
        <a href="clubs.html" class="btn btn-ghost btn-sm" id="jump-linked-clubs-btn">${t("constellations.joinLinked")}</a>
      </div>
    `;

    document.getElementById("set-fav-constellation-btn")?.addEventListener("click", () => {
      if (window.PHT_APP) {
        window.PHT_APP.setFavoriteConstellation(c.id, c.name[lang]);
        renderConstellationDetail();
      }
    });

    detailEl.querySelectorAll("[data-jump-club]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const clubId = btn.getAttribute("data-jump-club");
        document.getElementById("clubs")?.scrollIntoView({ behavior: "smooth" });
        window.PHT_APP?.openClubModal(clubId);
      });
    });
  }

  function selectConstellation(id) {
    activeConstellationId = id;
    renderSkyMap();
  }

  function renderOrbit() {
    const skyEl = document.getElementById("orbit-sky");
    const visualSkyEl = document.getElementById("orbit-visual-sky");
    const selectEl = document.getElementById("orbit-constellation");
    const authorInput = document.getElementById("orbit-author");
    const statusEl = document.getElementById("orbit-backend-status");
    if (!skyEl || !selectEl) return;

    const lang = getLang();
    const user = window.PHT_APP && window.PHT_APP.getCurrentUser();
    const mode = window.PHT_BACKEND ? window.PHT_BACKEND.getMode() : "local";

    if (statusEl) {
      statusEl.textContent = mode === "firebase" ? t("auth.modeFirebase") : t("auth.modeLocal");
    }

    selectEl.innerHTML = window.PHT_DATA.constellations
      .map((c) => `<option value="${c.id}">${c.name[lang]}</option>`)
      .join("");

    if (user && authorInput) {
      authorInput.value = `${user.name}${user.className ? " (" + user.className + ")" : ""}`;
      if (user.favoriteConstellation) selectEl.value = user.favoriteConstellation;
    }

    const wishes = currentWishes.length ? currentWishes : (window.PHT_BACKEND ? window.PHT_BACKEND.getWishesSync() : window.PHT_DATA.seedWishes);
    const ordered = wishes.slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

    if (visualSkyEl) {
      const rings = `
        <div class="orbit-ring" style="width:150px;height:150px;"></div>
        <div class="orbit-ring" style="width:290px;height:290px;"></div>
        <div class="orbit-ring" style="width:450px;height:450px;"></div>
      `;
      const dots = ordered
        .map((w, idx) => {
          const pos = getStarCoords(w, idx);
          const isActive = w.id === highlightedWishId;
          return `
            <button type="button"
              class="orbit-star-dot ${isActive ? "active" : ""}"
              style="left:${pos.x}%;top:${pos.y}%;"
              data-orbit-star="${escapeHtml(w.id)}"
              title="${escapeHtml(w.author)}: ${escapeHtml(w.message.slice(0, 60))}"
              aria-label="${escapeHtml(w.author)}">✦</button>
          `;
        })
        .join("");
      visualSkyEl.innerHTML = rings + dots;

      visualSkyEl.querySelectorAll("[data-orbit-star]").forEach((dot) => {
        dot.addEventListener("click", () => {
          highlightedWishId = dot.getAttribute("data-orbit-star");
          renderOrbit();
          const card = skyEl.querySelector(`[data-wish-card="${CSS.escape(highlightedWishId)}"]`);
          card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      });
    }

    skyEl.innerHTML = ordered
      .map((w) => {
        const c = getConstellationById(w.constellation);
        const canDelete = user && w.uid && user.uid === w.uid;
        return `
          <article class="wish-star-card ${w.id === highlightedWishId ? "highlighted" : ""}" data-wish-card="${escapeHtml(w.id)}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.4rem;">
              <span class="wish-author">${escapeHtml(w.author)}</span>
              ${canDelete ? `<button type="button" class="btn btn-ghost btn-sm" style="padding:0.15rem 0.45rem;font-size:0.72rem;" data-delete-wish="${escapeHtml(w.id)}">${t("orbit.deleteStar")}</button>` : ""}
            </div>
            <div class="wish-meta">${escapeHtml(w.role || "PHT")} • ${escapeHtml(c.name[lang].split("•")[0].trim())} • ${escapeHtml(w.createdAt)}</div>
            <p class="wish-body">${escapeHtml(w.message)}</p>
          </article>
        `;
      })
      .join("");

    skyEl.querySelectorAll("[data-delete-wish]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-delete-wish");
        try {
          await window.PHT_BACKEND.deleteWish(id);
          window.PHT_APP?.showToast(t("toast.starDeleted"));
        } catch (err) {
          window.PHT_APP?.showToast(err.message || "Error");
        }
      });
    });
  }

  function setupOrbitForm() {
    const form = document.getElementById("orbit-form");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const authorEl = document.getElementById("orbit-author");
      const constEl = document.getElementById("orbit-constellation");
      const msgEl = document.getElementById("orbit-message");
      const message = msgEl.value.trim();
      if (!message) {
        window.PHT_APP?.showToast(t("toast.starEmpty"));
        return;
      }

      const user = window.PHT_APP && window.PHT_APP.getCurrentUser();
      const author = authorEl.value.trim() || (user ? user.name : "Học sinh PHT");
      const role = user ? (user.className || (user.role === "teacher" ? "Giáo viên" : "Học sinh")) : "Khách tham quan";

      try {
        await window.PHT_BACKEND.createWish({
          author,
          role,
          constellation: constEl.value,
          message
        });
        msgEl.value = "";
        window.PHT_APP?.showToast(t("toast.starPosted"));
      } catch (err) {
        if (err && err.message === "AUTH_REQUIRED_FOR_FIREBASE_WISH") {
          window.PHT_APP?.showToast(t("toast.starAuthRequired"));
          document.getElementById("account-btn")?.click();
        } else {
          window.PHT_APP?.showToast(err.message || "Error");
        }
      }
    });
  }

  // Quiz logic
  function openQuizModal() {
    quizIndex = 0;
    quizScores = {};
    renderQuizStep();
    document.getElementById("quiz-modal")?.classList.add("open");
  }

  function renderQuizStep() {
    const body = document.getElementById("quiz-modal-body");
    if (!body) return;
    const lang = getLang();
    const questions = window.PHT_DATA.quiz;

    if (quizIndex >= questions.length) {
      let bestId = "polaris";
      let bestScore = -1;
      Object.keys(quizScores).forEach((k) => {
        if (quizScores[k] > bestScore) {
          bestScore = quizScores[k];
          bestId = k;
        }
      });
      const c = getConstellationById(bestId);
      const linkedClubs = window.PHT_DATA.clubs.filter((club) =>
        c.linkedClubIds.includes(club.id)
      );

      body.innerHTML = `
        <div style="text-align:center;padding:0.5rem 0;">
          <p style="color:var(--text-muted);margin-bottom:0.35rem;">${t("quiz.resultPrefix")}</p>
          <h3 style="color:var(--accent-secondary);margin-bottom:0.65rem;">✦ ${c.name[lang]}</h3>
          <p style="color:var(--text-secondary);margin-bottom:1rem;">${c.lore[lang]}</p>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.45rem;margin-bottom:1.25rem;">
            ${linkedClubs.map((cl) => `<span class="badge badge-accent">${cl.icon} ${cl.name[lang]}</span>`).join("")}
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:0.6rem;">
            <button type="button" id="quiz-apply-btn" class="btn btn-primary">${t("quiz.applyResult")}</button>
            <button type="button" id="quiz-restart-btn" class="btn btn-secondary">${t("quiz.restart")}</button>
          </div>
        </div>
      `;

      document.getElementById("quiz-restart-btn")?.addEventListener("click", openQuizModal);
      document.getElementById("quiz-apply-btn")?.addEventListener("click", () => {
        window.PHT_APP?.setFavoriteConstellation(bestId, c.name[lang]);
        selectConstellation(bestId);
        document.getElementById("quiz-modal")?.classList.remove("open");
        document.getElementById("constellations")?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }

    const q = questions[quizIndex];
    body.innerHTML = `
      <div class="badge" style="margin-bottom:0.75rem;">${quizIndex + 1} / ${questions.length}</div>
      <h4 style="margin-bottom:0.85rem;">${q.q[lang]}</h4>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt, idx) =>
              `<button type="button" class="quiz-option" data-opt="${idx}">${opt[lang]}</button>`
          )
          .join("")}
      </div>
    `;

    body.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const opt = q.options[Number(btn.getAttribute("data-opt"))];
        quizScores[opt.target] = (quizScores[opt.target] || 0) + 1;
        quizIndex += 1;
        renderQuizStep();
      });
    });
  }

  function initConstellationHub() {
    document.querySelectorAll("[data-hub-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-hub-tab");
        document.querySelectorAll("[data-hub-tab]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        document.querySelectorAll("[data-hub-panel]").forEach((p) =>
          p.classList.toggle("active", p.getAttribute("data-hub-panel") === target)
        );
      });
    });

    document.getElementById("open-quiz-btn")?.addEventListener("click", openQuizModal);
    document.getElementById("hero-quiz-btn")?.addEventListener("click", openQuizModal);
    document.getElementById("close-quiz-modal")?.addEventListener("click", () => {
      document.getElementById("quiz-modal")?.classList.remove("open");
    });

    if (window.PHT_BACKEND) {
      window.PHT_BACKEND.onWishesChange((list) => {
        currentWishes = list;
        renderOrbit();
      });
      currentWishes = window.PHT_BACKEND.getWishesSync();
    }

    setupOrbitForm();
    setupSkyZoom();
    renderSkyMap();
    renderOrbit();

    window.addEventListener("pht:langchange", () => {
      renderSkyMap();
      renderOrbit();
    });
    window.addEventListener("resize", updateSkyLabelScale);
    if (typeof ResizeObserver !== "undefined") {
      const svgEl = document.getElementById("constellation-svg");
      if (svgEl) new ResizeObserver(updateSkyLabelScale).observe(svgEl);
    }
    window.addEventListener("pht:authchange", () => {
      renderConstellationDetail();
      renderOrbit();
    });
  }

  window.PHT_CONSTELLATION = { init: initConstellationHub, selectConstellation };
})();
