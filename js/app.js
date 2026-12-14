// Bộ điều khiển chính — THPT Phạm Hồng Thái Cosmic Portal (tích hợp Firebase Auth & Cloud Firestore)
(function () {
  const THEME_KEY = "pht_theme";
  const GUEST_CLUBS_KEY = "pht_guest_clubs";
  const GUEST_FAV_KEY = "pht_guest_fav_constellation";

  let activeClubCategory = "all";
  let clubSearchQuery = "";
  let activeCampusId = "admin";
  let scheduleMode = "class";
  let scheduleSession = "all";
  let selectedClass = "12A3";
  let selectedTeacher = "";

  function t(key, vars) {
    return window.PHT_I18N_API.t(key, vars);
  }

  function lang() {
    return window.PHT_I18N_API.getLanguage();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(message) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
  }

  function getCurrentUser() {
    return window.PHT_BACKEND ? window.PHT_BACKEND.getCurrentUser() : null;
  }

  // -------------------- Theme Manager --------------------
  function applyTheme(themeId, silent) {
    const valid = ["deep-space", "aurora", "solar-gold", "daylight-nebula"];
    const next = valid.includes(themeId) ? themeId : "deep-space";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    const selector = document.getElementById("theme-select");
    if (selector) selector.value = next;

    const user = getCurrentUser();
    if (user && window.PHT_BACKEND) {
      window.PHT_BACKEND.updateProfile({ theme: next }).catch(() => {});
    }

    window.dispatchEvent(new CustomEvent("pht:themechange", { detail: { theme: next } }));
    if (!silent) {
      const label = selector?.options[selector.selectedIndex]?.text || next;
      showToast(t("toast.themeChanged", { theme: label }));
    }
  }

  // -------------------- Clubs & Favorite Constellation --------------------
  function getJoinedClubs() {
    const user = getCurrentUser();
    if (user && Array.isArray(user.joinedClubs)) return user.joinedClubs;
    try {
      return JSON.parse(localStorage.getItem(GUEST_CLUBS_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  async function toggleJoinClub(clubId) {
    const club = window.PHT_DATA.clubs.find((c) => c.id === clubId);
    if (!club) return;
    const current = getJoinedClubs().slice();
    const idx = current.indexOf(clubId);
    let joined = false;
    if (idx >= 0) {
      current.splice(idx, 1);
    } else {
      current.push(clubId);
      joined = true;
    }

    const user = getCurrentUser();
    if (user && window.PHT_BACKEND) {
      await window.PHT_BACKEND.updateProfile({ joinedClubs: current });
    } else {
      localStorage.setItem(GUEST_CLUBS_KEY, JSON.stringify(current));
    }

    renderClubs();
    renderAccountState();
    showToast(t(joined ? "toast.clubJoined" : "toast.clubLeft", { club: club.name[lang()] }));
  }

  async function setFavoriteConstellation(constId, displayName) {
    const user = getCurrentUser();
    if (user && window.PHT_BACKEND) {
      await window.PHT_BACKEND.updateProfile({ favoriteConstellation: constId });
    } else {
      localStorage.setItem(GUEST_FAV_KEY, constId);
      window.dispatchEvent(new CustomEvent("pht:authchange"));
    }
    showToast(t("toast.favUpdated", { name: displayName || constId }));
  }

  // -------------------- Account UI (Firebase + Local Demo) --------------------
  function renderAccountState() {
    const btn = document.getElementById("account-btn");
    if (!btn) return;
    const user = getCurrentUser();
    if (user) {
      btn.textContent = `✦ ${user.name}`;
      btn.classList.remove("btn-secondary");
      btn.classList.add("btn-primary");
    } else {
      btn.textContent = t("header.loginBtn");
      btn.classList.remove("btn-primary");
      btn.classList.add("btn-secondary");
    }
  }

  function openAuthModal() {
    renderAuthModalBody();
    document.getElementById("auth-modal")?.classList.add("open");
  }

  function renderAuthModalBody(modeOverride) {
    const titleEl = document.getElementById("auth-modal-title");
    const bodyEl = document.getElementById("auth-modal-body");
    if (!titleEl || !bodyEl) return;

    const user = getCurrentUser();
    const l = lang();
    const backendMode = window.PHT_BACKEND ? window.PHT_BACKEND.getMode() : "local";
    const cloudOffline = Boolean(window.PHT_BACKEND && window.PHT_BACKEND.isCloudOffline && window.PHT_BACKEND.isCloudOffline());
    const passwordDisabled = Boolean(
      window.PHT_BACKEND && window.PHT_BACKEND.isPasswordAuthDisabled && window.PHT_BACKEND.isPasswordAuthDisabled()
    );
    const modeLabel =
      backendMode === "firebase"
        ? t(cloudOffline ? "auth.modeFirebaseOffline" : "auth.modeFirebase")
        : t("auth.modeLocal");
    const canRetry = backendMode === "firebase" && (cloudOffline || passwordDisabled);
    const backendNotes = [
      backendMode === "firebase" && cloudOffline ? `<p class="auth-backend-note">${t("auth.cloudOfflineNote")}</p>` : "",
      backendMode === "firebase" && passwordDisabled
        ? `<p class="auth-backend-note">${t("auth.passwordDisabledNote")}</p>`
        : "",
      canRetry
        ? `<p class="auth-backend-note auth-backend-retry"><span>${t("auth.retryHint")}</span><button type="button" class="btn btn-ghost btn-sm" data-fb-retry>${t("auth.retryFirebase")}</button></p>`
        : ""
    ]
      .filter(Boolean)
      .join("");

    if (user) {
      titleEl.textContent = t("auth.titleProfile");
      const joined = getJoinedClubs();
      const clubBadges = joined.length
        ? joined
            .map((id) => window.PHT_DATA.clubs.find((c) => c.id === id))
            .filter(Boolean)
            .map((c) => `<span class="badge badge-accent">${c.icon} ${escapeHtml(c.name[l])}</span>`)
            .join("")
        : `<span style="color:var(--text-muted);font-size:0.88rem;">${t("auth.noClubsJoined")}</span>`;

      bodyEl.innerHTML = `
        <div class="status-pill" style="margin-bottom:1rem;">${modeLabel}</div>
        ${backendNotes}
        <form id="profile-form" class="form-grid">
          <div class="field-group">
            <label class="field-label">${t("auth.nameLabel")}</label>
            <input class="input-control" id="prof-name" required maxlength="80" value="${escapeHtml(user.name)}" />
          </div>
          <div class="field-group">
            <label class="field-label">${t("auth.roleLabel")}</label>
            <select class="input-control" id="prof-role">
              <option value="student" ${user.role === "student" ? "selected" : ""}>${t("auth.roleStudent")}</option>
              <option value="teacher" ${user.role === "teacher" ? "selected" : ""}>${t("auth.roleTeacher")}</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label">${t("auth.classLabel")}</label>
            <input class="input-control" id="prof-class" maxlength="50" value="${escapeHtml(user.className || "")}" placeholder="VD: 12A3 / Tổ Hóa-Sinh" />
          </div>
          <div class="field-group">
            <label class="field-label">${t("auth.favConstellationLabel")}</label>
            <select class="input-control" id="prof-const">
              ${window.PHT_DATA.constellations
                .map(
                  (c) =>
                    `<option value="${c.id}" ${user.favoriteConstellation === c.id ? "selected" : ""}>${c.name[l]}</option>`
                )
                .join("")}
            </select>
          </div>
          <div>
            <div class="field-label" style="margin-bottom:0.4rem;">${t("auth.joinedClubsTitle")}</div>
            <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">${clubBadges}</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:0.6rem;justify-content:space-between;margin-top:0.3rem;">
            <button type="submit" class="btn btn-primary">${t("auth.saveProfile")}</button>
            <button type="button" id="logout-btn" class="btn btn-ghost">${t("auth.logoutBtn")}</button>
          </div>
        </form>
      `;

      document.getElementById("profile-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = document.getElementById("prof-name").value.trim();
        const role = document.getElementById("prof-role").value;
        const className = document.getElementById("prof-class").value.trim();
        const favoriteConstellation = document.getElementById("prof-const").value;
        if (!name) return;
        try {
          await window.PHT_BACKEND.updateProfile({ name, role, className, favoriteConstellation });
          showToast(t("toast.profileSaved"));
          document.getElementById("auth-modal")?.classList.remove("open");
        } catch (err) {
          showToast(t("toast.authError", { msg: err.message }));
        }
      });

      document.getElementById("logout-btn")?.addEventListener("click", async () => {
        await window.PHT_BACKEND.signOut();
        renderClubs();
        showToast(t("toast.loggedOut"));
        document.getElementById("auth-modal")?.classList.remove("open");
      });
      return;
    }

    const mode = modeOverride || "login";
    titleEl.textContent = mode === "login" ? t("auth.titleLogin") : t("auth.titleRegister");
    bodyEl.innerHTML = `
      <div class="status-pill" style="margin-bottom:0.85rem;">${modeLabel}</div>
      ${backendNotes}
      <div class="tabs-bar" style="margin-bottom:1rem;">
        <button type="button" class="tab-btn ${mode === "login" ? "active" : ""}" data-auth-tab="login">${t("auth.tabLogin")}</button>
        <button type="button" class="tab-btn ${mode === "register" ? "active" : ""}" data-auth-tab="register">${t("auth.tabRegister")}</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:1rem;">
        ${backendMode === "firebase"
          ? `<button type="button" id="google-signin-btn" class="btn btn-primary btn-sm">${t("auth.googleBtn")}</button>`
          : `<button type="button" id="demo-student-btn" class="btn btn-secondary btn-sm">${t("auth.demoStudent")}</button>
             <button type="button" id="demo-teacher-btn" class="btn btn-secondary btn-sm">${t("auth.demoTeacher")}</button>`}
      </div>
      <form id="auth-form" class="form-grid">
        ${
          mode === "register"
            ? `<div class="field-group">
                 <label class="field-label">${t("auth.nameLabel")}</label>
                 <input class="input-control" id="auth-name" required maxlength="80" placeholder="Ngô Nam Khánh" />
               </div>
               <div class="field-group">
                 <label class="field-label">${t("auth.roleLabel")}</label>
                 <select class="input-control" id="auth-role">
                   <option value="student">${t("auth.roleStudent")}</option>
                   <option value="teacher">${t("auth.roleTeacher")}</option>
                 </select>
               </div>
               <div class="field-group">
                 <label class="field-label">${t("auth.classLabel")}</label>
                 <input class="input-control" id="auth-class" maxlength="50" placeholder="12A3 / Tổ Ngoại Ngữ" />
               </div>`
            : ""
        }
        <div class="field-group">
          <label class="field-label">${t("auth.emailLabel")}</label>
          <input class="input-control" id="auth-email" type="email" required placeholder="namkhanhngo@gmail.com" />
        </div>
        <div class="field-group">
          <label class="field-label">${t("auth.passwordLabel")}</label>
          <input class="input-control" id="auth-pass" type="password" required minlength="6" placeholder="••••••" />
        </div>
        <button type="submit" class="btn btn-primary">${mode === "login" ? t("auth.submitLogin") : t("auth.submitRegister")}</button>
      </form>
    `;

    bodyEl.querySelectorAll("[data-auth-tab]").forEach((btn) => {
      btn.addEventListener("click", () => renderAuthModalBody(btn.getAttribute("data-auth-tab")));
    });

    document.getElementById("google-signin-btn")?.addEventListener("click", async () => {
      try {
        const u = await window.PHT_BACKEND.signInWithGoogle();
        showToast(t("toast.authSuccess", { name: u.name }));
        document.getElementById("auth-modal")?.classList.remove("open");
      } catch (err) {
        showToast(t("toast.authError", { msg: err.message }));
      }
    });

    document.getElementById("demo-student-btn")?.addEventListener("click", () => {
      const u = window.PHT_BACKEND.signInDemo({
        uid: "demo-student-12a3",
        email: "bodyandsoul69@gmail.com",
        name: "Nguyễn Anh Khoa",
        role: "student",
        className: "12A3",
        favoriteConstellation: "cassiopeia",
        joinedClubs: ["pop", "hopht"]
      });
      renderClubs();
      showToast(t("toast.authSuccess", { name: u.name }));
      document.getElementById("auth-modal")?.classList.remove("open");
    });

    document.getElementById("demo-teacher-btn")?.addEventListener("click", () => {
      const u = window.PHT_BACKEND.signInDemo({
        uid: "demo-teacher-toan",
        email: "cohaianhfake@gmail.com",
        name: "Cô Tạ Lê Hải Anh",
        role: "teacher",
        className: "Tổ Toán • GVCN 12A1",
        favoriteConstellation: "orion",
        joinedClubs: ["library"]
      });
      renderClubs();
      showToast(t("toast.authSuccess", { name: u.name }));
      document.getElementById("auth-modal")?.classList.remove("open");
    });

    document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-pass").value;
      if (!email || !password) {
        showToast(t("toast.authInvalid"));
        return;
      }

      try {
        let u;
        if (mode === "register") {
          const name = document.getElementById("auth-name").value.trim();
          const role = document.getElementById("auth-role").value;
          const className = document.getElementById("auth-class").value.trim();
          if (!name) {
            showToast(t("toast.authInvalid"));
            return;
          }
          u = await window.PHT_BACKEND.registerWithEmail({
            email,
            password,
            name,
            role,
            className,
            joinedClubs: getJoinedClubs(),
            favoriteConstellation: localStorage.getItem(GUEST_FAV_KEY) || "polaris"
          });
        } else {
          u = await window.PHT_BACKEND.signInWithEmail({ email, password });
        }
        if (u.theme) applyTheme(u.theme, true);
        renderClubs();
        showToast(t("toast.authSuccess", { name: u.name }));
        document.getElementById("auth-modal")?.classList.remove("open");
      } catch (err) {
        showToast(t("toast.authError", { msg: err.message }));
      }
    });
  }

  // -------------------- Hero Spotlight & School About --------------------
  function renderSpotlight() {
    const el = document.getElementById("hero-spotlight-list");
    if (!el) return;
    const l = lang();
    const items = window.PHT_DATA.news.slice(0, 3);
    el.innerHTML = items
      .map(
        (item) => `
        <div class="spotlight-item">
          <span class="spotlight-dot" aria-hidden="true"></span>
          <div>
            <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(item.date)} • ${escapeHtml(item.tag[l])}</div>
            <div style="font-weight:600;font-size:0.93rem;">${escapeHtml(item.title[l])}</div>
          </div>
        </div>
      `
      )
      .join("");
  }

  function renderAbout() {
    const l = lang();
    const tl = document.getElementById("timeline-list");
    if (tl) {
      tl.innerHTML = window.PHT_DATA.timeline
        .map(
          (item) => `
          <div class="timeline-item">
            <div class="timeline-year">${item.year}</div>
            <div>
              <div style="font-weight:700;margin-bottom:0.2rem;">${escapeHtml(item[l].title)}</div>
              <div style="font-size:0.9rem;color:var(--text-secondary);">${escapeHtml(item[l].desc)}</div>
            </div>
          </div>
        `
        )
        .join("");
    }

    const ach = document.getElementById("achievements-list");
    if (ach) {
      ach.innerHTML = window.PHT_DATA.achievements[l]
        .map((txt) => `<li>${escapeHtml(txt)}</li>`)
        .join("");
    }

    const zonesEl = document.getElementById("campus-zones");
    const zoneDetailEl = document.getElementById("campus-zone-detail");
    if (zonesEl && zoneDetailEl) {
      zonesEl.innerHTML = window.PHT_DATA.campusZones
        .map(
          (z) => `
          <button type="button" class="campus-zone ${z.id === activeCampusId ? "active" : ""}" data-zone="${z.id}">
            <div class="campus-zone-tag">${escapeHtml(z.tag)}</div>
            <div class="campus-zone-title">${escapeHtml(z[l].title)}</div>
          </button>
        `
        )
        .join("");

      const active =
        window.PHT_DATA.campusZones.find((z) => z.id === activeCampusId) ||
        window.PHT_DATA.campusZones[0];
      zoneDetailEl.innerHTML = `<strong>${escapeHtml(active[l].title)}:</strong> <span style="color:var(--text-secondary);">${escapeHtml(active[l].desc)}</span>`;

      zonesEl.querySelectorAll("[data-zone]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCampusId = btn.getAttribute("data-zone");
          renderAbout();
        });
      });
    }
  }

  // -------------------- Clubs Directory (Facebook Registration + Notes) --------------------
  function renderClubs() {
    const grid = document.getElementById("clubs-grid");
    if (!grid) return;
    const l = lang();
    const joined = getJoinedClubs();
    const q = clubSearchQuery.trim().toLowerCase();

    const filtered = window.PHT_DATA.clubs.filter((c) => {
      const matchCat = activeClubCategory === "all" || c.category === activeClubCategory;
      const hay = (c.name[l] + " " + c.desc[l] + " " + c.note[l]).toLowerCase();
      return matchCat && (!q || hay.includes(q));
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">${t("clubs.empty")}</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((c) => {
        const isJoined = joined.includes(c.id);
        const regLink = c.facebookUrl || c.schoolUrl;
        const regLabel = c.facebookUrl ? t("clubs.registerFbBtn") : t("clubs.registerPortalBtn");
        return `
          <article class="card club-card">
            <div>
              <div class="club-top">
                <div style="display:flex;gap:0.75rem;align-items:center;">
                  <div class="club-icon" aria-hidden="true">${c.icon}</div>
                  <div>
                    <h3 style="font-size:1.03rem;margin-bottom:0.2rem;">${escapeHtml(c.name[l])}</h3>
                    <span class="badge">${escapeHtml(c.constellation.toUpperCase())}</span>
                  </div>
                </div>
              </div>
              <p style="font-size:0.9rem;color:var(--text-secondary);margin:0.85rem 0 0;">${escapeHtml(c.desc[l])}</p>
              <div class="club-note">${escapeHtml(c.note[l])}</div>
            </div>
            <div class="club-actions">
              <a href="${regLink}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${regLabel}</a>
              <button type="button" class="btn btn-secondary btn-sm" data-club-detail="${c.id}">${t("clubs.detailBtn")}</button>
              <button type="button" class="btn ${isJoined ? "btn-secondary" : "btn-ghost"} btn-sm" data-club-join="${c.id}">
                ${isJoined ? t("clubs.joinedBtn") : t("clubs.joinBtn")}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-club-detail]").forEach((btn) => {
      btn.addEventListener("click", () => openClubModal(btn.getAttribute("data-club-detail")));
    });
    grid.querySelectorAll("[data-club-join]").forEach((btn) => {
      btn.addEventListener("click", () => toggleJoinClub(btn.getAttribute("data-club-join")));
    });
  }

  function openClubModal(clubId) {
    const club = window.PHT_DATA.clubs.find((c) => c.id === clubId);
    const modal = document.getElementById("club-modal");
    const titleEl = document.getElementById("club-modal-title");
    const bodyEl = document.getElementById("club-modal-body");
    if (!club || !modal || !titleEl || !bodyEl) return;

    const l = lang();
    const isJoined = getJoinedClubs().includes(club.id);
    titleEl.textContent = `${club.icon} ${club.name[l]}`;
    bodyEl.innerHTML = `
      <p style="color:var(--text-secondary);margin-bottom:0.85rem;">${escapeHtml(club.desc[l])}</p>
      <div class="club-note" style="margin-bottom:1.1rem;">${escapeHtml(club.note[l])}</div>
      <div style="display:flex;flex-wrap:wrap;gap:0.6rem;justify-content:space-between;">
        ${club.facebookUrl ? `<a href="${club.facebookUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${t("clubs.registerFbBtn")}</a>` : ""}
        <button type="button" id="modal-join-club-btn" class="btn btn-secondary">
          ${isJoined ? t("clubs.joinedBtn") : t("clubs.joinBtn")}
        </button>
        <a href="${club.schoolUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">${t("clubs.registerPortalBtn")}</a>
      </div>
    `;
    modal.classList.add("open");

    document.getElementById("modal-join-club-btn")?.addEventListener("click", async () => {
      await toggleJoinClub(club.id);
      openClubModal(club.id);
    });
  }

  // -------------------- Real Timetable Lookup (with Full Teacher Names & Subject Legend) --------------------
  function getTeacherFullName(shortName) {
    const map = window.PHT_SCHEDULE?.teachers || {};
    const entry = map[shortName];
    return entry ? entry.fullName : shortName;
  }

  function getAllTeachers() {
    const tkb = window.PHT_SCHEDULE?.timetables || {};
    const set = new Set();
    Object.values(tkb).forEach((cls) => {
      Object.values(cls.days || {}).forEach((periods) => {
        Object.values(periods || {}).forEach((cell) => {
          const idx = cell.indexOf(" - ");
          if (idx > 0) {
            const teacher = cell.slice(idx + 3).trim();
            if (teacher) set.add(teacher);
          }
        });
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }

  function getSubjectLabel(code) {
    const key = "subject." + code;
    const translated = t(key);
    if (translated !== key) return translated;
    const found = (window.PHT_SCHEDULE?.subjects || []).find((s) => s.code === code);
    return found ? found.name : code;
  }

  function renderSubjectLegend() {
    const legendEl = document.getElementById("subject-legend-grid");
    if (!legendEl || !window.PHT_SCHEDULE?.subjects) return;
    legendEl.innerHTML = window.PHT_SCHEDULE.subjects
      .map(
        (s) =>
          `<span class="subject-chip" title="${escapeHtml(s.code)} — ${escapeHtml(getSubjectLabel(s.code))}"><span class="subject-chip-code">${escapeHtml(s.code)}</span><span class="subject-chip-name">${escapeHtml(getSubjectLabel(s.code))}</span></span>`
      )
      .join("");
  }

  // -------------------- Station Clock & Google Map --------------------
  const STATION_TZ = "Asia/Ho_Chi_Minh";
  const STATION_TIME_FMT = new Intl.DateTimeFormat("en-GB", {
    timeZone: STATION_TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const STATION_DATE_FMT = {
    vi: new Intl.DateTimeFormat("vi-VN", {
      timeZone: STATION_TZ,
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }),
    en: new Intl.DateTimeFormat("en-GB", {
      timeZone: STATION_TZ,
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    })
  };
  let stationClockTimer = null;

  function renderStationClock() {
    const hoursEl = document.getElementById("station-hours");
    const minutesEl = document.getElementById("station-minutes");
    const secondsEl = document.getElementById("station-seconds");
    const dateEl = document.getElementById("station-date");
    if (!hoursEl || !minutesEl || !secondsEl || !dateEl) return;

    const now = new Date();
    const parts = STATION_TIME_FMT.formatToParts(now);
    const value = (type) => {
      const part = parts.find((p) => p.type === type);
      return part ? part.value : "00";
    };
    const hour = value("hour");
    hoursEl.textContent = hour === "24" ? "00" : hour;
    minutesEl.textContent = value("minute");
    secondsEl.textContent = value("second");

    const current = lang() === "en" ? "en" : "vi";
    let dateText = STATION_DATE_FMT[current].format(now);
    if (current === "vi") {
      dateText = dateText.charAt(0).toUpperCase() + dateText.slice(1);
    }
    dateEl.textContent = dateText;
  }

  function startStationClock() {
    if (stationClockTimer) return;
    renderStationClock();
    stationClockTimer = window.setInterval(() => {
      if (!document.hidden) renderStationClock();
    }, 1000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) renderStationClock();
    });
  }

  function syncStationMapLanguage() {
    const frame = document.getElementById("school-map");
    if (!frame) return;
    frame.title = t("visit.mapIframeTitle");
    try {
      const url = new URL(frame.src, window.location.href);
      const next = lang() === "en" ? "en" : "vi";
      if (url.searchParams.get("hl") !== next) {
        url.searchParams.set("hl", next);
        frame.src = url.toString();
      }
    } catch (err) {
      /* keep the current embed if the URL cannot be parsed */
    }
  }

  function classHasTimetable(className) {
    const cls = window.PHT_SCHEDULE?.timetables?.[className];
    if (!cls || !cls.days) return false;
    return Object.values(cls.days).some((periods) => Object.keys(periods || {}).length > 0);
  }

  function renderScheduleControls() {
    const tkb = window.PHT_SCHEDULE?.timetables || {};
    const classGroup = document.getElementById("schedule-class-group");
    const teacherGroup = document.getElementById("schedule-teacher-group");
    const classSelect = document.getElementById("schedule-class-select");
    const teacherList = document.getElementById("schedule-teacher-list");
    const teacherInput = document.getElementById("schedule-teacher-input");

    if (classGroup) classGroup.style.display = scheduleMode === "class" ? "flex" : "none";
    if (teacherGroup) teacherGroup.style.display = scheduleMode === "teacher" ? "flex" : "none";

    if (classSelect) {
      const classes = Object.keys(tkb).filter((c) => {
        if (scheduleSession === "all") return true;
        return tkb[c].session === scheduleSession;
      });
      if (!classes.includes(selectedClass) && classes.length > 0) {
        selectedClass = classes.find((c) => classHasTimetable(c)) || classes[0];
      }
      classSelect.innerHTML = classes
        .map((c) => {
          const label = classHasTimetable(c) ? c : `${c} (${t("schedule.noDataShort")})`;
          return `<option value="${c}" ${c === selectedClass ? "selected" : ""}>${label}</option>`;
        })
        .join("");
    }

    if (teacherList) {
      const teachers = getAllTeachers();
      if (!selectedTeacher && teachers.length) {
        selectedTeacher = teachers.find((x) => x.includes("Hải Anh")) || teachers[0];
      }
      if (teacherInput && !teacherInput.value) {
        teacherInput.value = selectedTeacher;
      }
      teacherList.innerHTML = teachers
        .map((tc) => {
          const full = getTeacherFullName(tc);
          const label = full !== tc ? `${tc} — ${full}` : tc;
          return `<option value="${escapeHtml(tc)}" label="${escapeHtml(label)}"></option>`;
        })
        .join("");
    }
  }

  function renderScheduleTable() {
    const tkb = window.PHT_SCHEDULE?.timetables || {};
    const tbody = document.getElementById("schedule-tbody");
    const metaEl = document.getElementById("schedule-active-meta");
    if (!tbody || !metaEl) return;

    const days = ["T.2", "T.3", "T.4", "T.5", "T.6", "T.7"];
    const periods = ["1", "2", "3", "4", "5"];

    if (scheduleMode === "class") {
      const data = tkb[selectedClass];
      if (!data || !classHasTimetable(selectedClass)) {
        metaEl.innerHTML = `<span class="badge badge-accent">${escapeHtml(selectedClass)}</span> <span class="badge">${t("schedule.noDataShort")}</span>`;
        tbody.innerHTML = `<tr><td colspan="7" class="tkb-empty">${t("schedule.emptyClass")}</td></tr>`;
        return;
      }
      const badgeText = data.session === "morning" ? t("schedule.badgeMorning") : t("schedule.badgeAfternoon");
      metaEl.innerHTML = `<span class="badge badge-accent">${escapeHtml(selectedClass)}</span> <span class="badge">${badgeText}</span> <span class="badge badge-success">${t("schedule.effectiveTag")}</span>`;

      tbody.innerHTML = periods
        .map((p) => {
          const cells = days
            .map((d) => {
              const raw = data.days?.[d]?.[p] || "";
              if (!raw) return `<td style="color:var(--text-muted);">—</td>`;
              const parts = raw.split(" - ");
              const subjCode = parts[0] || raw;
              const subjFull = getSubjectLabel(subjCode);
              const shortTeacher = parts.slice(1).join(" - ");
              const fullTeacher = getTeacherFullName(shortTeacher);
              return `<td title="${escapeHtml(subjFull)} — ${escapeHtml(fullTeacher)}"><span class="tkb-cell-subj">${escapeHtml(subjFull)}</span><span class="tkb-cell-teacher">${escapeHtml(subjCode)} • ${escapeHtml(fullTeacher)}</span></td>`;
            })
            .join("");
          return `<tr><td>${p}</td>${cells}</tr>`;
        })
        .join("");
      return;
    }

    const q = (selectedTeacher || "").trim().toLowerCase();
    if (!q) {
      tbody.innerHTML = `<tr><td colspan="7">${t("schedule.noData")}</td></tr>`;
      return;
    }

    const displayFull = getTeacherFullName(selectedTeacher);
    metaEl.innerHTML = `<span class="badge badge-accent">${escapeHtml(displayFull)}</span> <span class="badge badge-success">${t("schedule.effectiveTag")}</span>`;

    let hasAny = false;
    const rowsHtml = periods
      .map((p) => {
        const cells = days
          .map((d) => {
            const matches = [];
            Object.keys(tkb).forEach((cname) => {
              const cls = tkb[cname];
              if (scheduleSession !== "all" && cls.session !== scheduleSession) return;
              const cell = cls.days?.[d]?.[p] || "";
              const idx = cell.indexOf(" - ");
              if (idx > 0) {
                const subjCode = cell.slice(0, idx).trim();
                const subjFull = getSubjectLabel(subjCode);
                const shortT = cell.slice(idx + 3).trim();
                const fullT = getTeacherFullName(shortT);
                if (shortT.toLowerCase().includes(q) || fullT.toLowerCase().includes(q)) {
                  const tag = cls.session === "morning" ? "S" : "C";
                  matches.push({ cname, subjCode, subjFull, fullT, tag });
                }
              }
            });
            if (!matches.length) return `<td style="color:var(--text-muted);">—</td>`;
            hasAny = true;
            return `<td>${matches
              .map(
                (m) =>
                  `<span class="tkb-cell-subj">${escapeHtml(m.cname)} (${m.tag})</span><span class="tkb-cell-teacher">${escapeHtml(m.subjFull)} (${escapeHtml(m.subjCode)}) • ${escapeHtml(m.fullT)}</span>`
              )
              .join("<hr style='border:0;border-top:1px dashed var(--border-subtle);margin:4px 0;'>")}</td>`;
          })
          .join("");
        return `<tr><td>${p}</td>${cells}</tr>`;
      })
      .join("");

    tbody.innerHTML = hasAny ? rowsHtml : `<tr><td colspan="7">${t("schedule.noData")}</td></tr>`;
  }

  // -------------------- News & Documents --------------------
  function renderNewsAndDocs() {
    const l = lang();
    const newsEl = document.getElementById("news-list");
    const docsEl = document.getElementById("docs-list");

    if (newsEl) {
      newsEl.innerHTML = window.PHT_DATA.news
        .map(
          (n) => `
          <article class="news-item">
            <div class="news-meta">
              <span class="badge badge-accent">${escapeHtml(n.tag[l])}</span>
              <span>${escapeHtml(n.date)}</span>
            </div>
            <h3 style="font-size:1.02rem;margin-bottom:0.35rem;">${escapeHtml(n.title[l])}</h3>
            <p style="font-size:0.9rem;color:var(--text-secondary);margin:0 0 0.6rem;">${escapeHtml(n.summary[l])}</p>
            <a href="${n.url}" target="_blank" rel="noopener noreferrer" style="font-size:0.86rem;font-weight:600;">${t("news.readMore")}</a>
          </article>
        `
        )
        .join("");
    }

    if (docsEl) {
      docsEl.innerHTML = window.PHT_DATA.documents
        .map(
          (d) => `
          <a class="doc-item" href="${d.url}" target="_blank" rel="noopener noreferrer">
            <div>
              <div style="font-weight:700;font-size:0.88rem;color:var(--accent-secondary);">${escapeHtml(d.code)}</div>
              <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(d.label[l])}</div>
            </div>
            <span aria-hidden="true">↗</span>
          </a>
        `
        )
        .join("");
    }
  }

  // -------------------- Init --------------------
  function init() {
    const savedTheme = localStorage.getItem(THEME_KEY) || "deep-space";
    applyTheme(savedTheme, true);
    window.PHT_I18N_API.applyDomTranslations();

    window.PHT_BACKEND?.init();

    window.PHT_BACKEND?.onAuthChange((user) => {
      renderAccountState();
      renderClubs();
      if (user && user.theme && user.theme !== document.documentElement.getAttribute("data-theme")) {
        applyTheme(user.theme, true);
      }
      if (user && user.lang && user.lang !== lang()) {
        window.PHT_I18N_API.setLanguage(user.lang);
      }
    });

    document.getElementById("theme-select")?.addEventListener("change", (e) => {
      applyTheme(e.target.value, false);
    });

    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang-btn");
        window.PHT_I18N_API.setLanguage(nextLang);
        const user = getCurrentUser();
        if (user && window.PHT_BACKEND) {
          window.PHT_BACKEND.updateProfile({ lang: nextLang }).catch(() => {});
        }
        showToast(t("toast.langChanged"));
      });
    });

    const navBtn = document.getElementById("mobile-menu-btn");
    const mainNav = document.getElementById("main-nav");
    navBtn?.addEventListener("click", () => mainNav?.classList.toggle("open"));
    mainNav?.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => mainNav.classList.remove("open"));
    });

    document.getElementById("account-btn")?.addEventListener("click", openAuthModal);
    document.getElementById("auth-modal")?.addEventListener("click", (e) => {
      const retryBtn = e.target.closest ? e.target.closest("[data-fb-retry]") : null;
      if (!retryBtn) return;
      // Cho phép thử lại Firebase ngay sau khi sửa cấu hình trong Firebase Console
      try {
        localStorage.removeItem("pht_fb_firestore_offline");
        localStorage.removeItem("pht_fb_password_disabled");
      } catch (err) {
        /* storage may be unavailable */
      }
      window.location.reload();
    });
    document.getElementById("close-auth-modal")?.addEventListener("click", () => {
      document.getElementById("auth-modal")?.classList.remove("open");
      if (window.location.hash === "#account") {
        try {
          history.replaceState(null, "", window.location.pathname + window.location.search);
        } catch (err) {
          /* file:// or restricted contexts may block history updates */
        }
      }
    });
    document.getElementById("close-club-modal")?.addEventListener("click", () => {
      document.getElementById("club-modal")?.classList.remove("open");
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.remove("open");
      });
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal-backdrop.open").forEach((m) => m.classList.remove("open"));
      }
    });

    document.querySelectorAll("[data-club-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeClubCategory = btn.getAttribute("data-club-cat");
        document.querySelectorAll("[data-club-cat]").forEach((b) =>
          b.classList.toggle("active", b === btn)
        );
        renderClubs();
      });
    });
    document.getElementById("club-search-input")?.addEventListener("input", (e) => {
      clubSearchQuery = e.target.value;
      renderClubs();
    });

    document.getElementById("schedule-mode-select")?.addEventListener("change", (e) => {
      scheduleMode = e.target.value;
      renderScheduleControls();
      renderScheduleTable();
    });
    document.getElementById("schedule-session-select")?.addEventListener("change", (e) => {
      scheduleSession = e.target.value;
      renderScheduleControls();
      renderScheduleTable();
    });
    document.getElementById("schedule-class-select")?.addEventListener("change", (e) => {
      selectedClass = e.target.value;
      renderScheduleTable();
    });
    document.getElementById("schedule-teacher-input")?.addEventListener("input", (e) => {
      selectedTeacher = e.target.value;
      renderScheduleTable();
    });

    renderAccountState();
    renderSpotlight();
    renderAbout();
    renderClubs();
    renderScheduleControls();
    renderSubjectLegend();
    renderScheduleTable();
    renderNewsAndDocs();
    startStationClock();
    syncStationMapLanguage();
    window.PHT_CONSTELLATION?.init();

    if (window.location.hash === "#account") {
      openAuthModal();
    }

    window.addEventListener("pht:langchange", () => {
      renderAccountState();
      renderSpotlight();
      renderAbout();
      renderClubs();
      renderSubjectLegend();
      renderScheduleControls();
      renderScheduleTable();
      renderNewsAndDocs();
      renderStationClock();
      syncStationMapLanguage();
    });
  }

  window.PHT_APP = {
    getCurrentUser,
    setFavoriteConstellation,
    openClubModal,
    showToast
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
