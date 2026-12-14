// Lớp dịch vụ dữ liệu thống nhất: Firebase (Auth + Cloud Firestore) & Local Demo fallback
(function () {
  const LOCAL_PROFILE_KEY = "pht_local_demo_profile";
  const LOCAL_WISHES_KEY = "pht_orbit_wishes";
  const PROFILE_CACHE_PREFIX = "pht_fb_profile_";
  const PASSWORD_AUTH_FLAG = "pht_fb_password_disabled";
  const FIRESTORE_FLAG = "pht_fb_firestore_offline";
  const FIRESTORE_RETRY_MS = 30 * 60 * 1000; // thử lại Firestore sau 30 phút

  let mode = "local"; // "firebase" | "local"
  let auth = null;
  let db = null;
  let currentUser = null;
  let wishUnsubscribe = null;
  let authListeners = [];
  let wishListeners = [];
  let warnedFirestore = false;

  function isFirebaseConfigured() {
    const cfg = window.PHT_FIREBASE_CONFIG;
    return Boolean(
      cfg &&
        cfg.apiKey &&
        !String(cfg.apiKey).startsWith("YOUR_") &&
        cfg.projectId &&
        !String(cfg.projectId).startsWith("YOUR_") &&
        typeof window.firebase !== "undefined"
    );
  }

  function notifyAuth() {
    authListeners.forEach((cb) => cb(currentUser));
    window.dispatchEvent(new CustomEvent("pht:authchange", { detail: { user: currentUser, mode } }));
  }

  function notifyWishes(list) {
    wishListeners.forEach((cb) => cb(list));
  }

  // -------------------- Local Demo Helpers (No plaintext passwords stored) --------------------
  function loadLocalProfile() {
    try {
      const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveLocalProfile(profile) {
    if (profile) {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
    } else {
      localStorage.removeItem(LOCAL_PROFILE_KEY);
    }
  }

  function loadLocalWishes() {
    try {
      const raw = localStorage.getItem(LOCAL_WISHES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      // ignore
    }
    return window.PHT_DATA.seedWishes.slice();
  }

  function saveLocalWishes(list) {
    try {
      localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(list));
    } catch (_) {
      // ignore
    }
  }

  // -------------------- Firebase Resilience Helpers --------------------
  // Firebase có thể không phản hồi (offline, chưa tạo Firestore, API key bị giới hạn),
  // hoặc provider Email/Password chưa được bật. Các helper dưới đây giúp trang
  // tự chuyển sang dữ liệu cục bộ thay vì ném lỗi ra console.
  function readJSON(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeJSON(key, value) {
    try {
      if (value === null || value === undefined) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignore storage failures
    }
  }

  // Firestore có thể treo rất lâu khi mạng bị chặn; đặt hạn chờ để fallback nhanh.
  function withTimeout(promise, ms, label) {
    let timerId = null;
    const timeout = new Promise((_, reject) => {
      timerId = window.setTimeout(() => {
        const err = new Error((label || "Firestore request") + " timed out");
        err.code = "deadline-exceeded";
        reject(err);
      }, ms);
    });
    return Promise.race([promise, timeout]).finally(() => {
      if (timerId) window.clearTimeout(timerId);
    });
  }

  function warnFirestoreOnce() {
    // Ghi nhớ để các lần tải trang tiếp theo dùng dữ liệu cục bộ luôn, không chờ Firestore
    writeJSON(FIRESTORE_FLAG, { at: Date.now() });
    if (warnedFirestore) return;
    warnedFirestore = true;
    console.warn(
      "[PHT] Cloud Firestore không phản hồi (offline, chưa tạo database hoặc API key bị giới hạn). " +
        "Trang tự dùng dữ liệu cục bộ để tiếp tục hoạt động."
    );
  }

  function firestoreKnownOffline() {
    const flag = readJSON(FIRESTORE_FLAG);
    return Boolean(flag && flag.at && Date.now() - flag.at < FIRESTORE_RETRY_MS);
  }

  function clearFirestoreOffline() {
    try {
      localStorage.removeItem(FIRESTORE_FLAG);
    } catch (_) {
      // ignore
    }
  }

  function isCloudOffline() {
    return warnedFirestore;
  }

  function notePasswordFallback() {
    if (window.__phtPasswordFallbackNoted) return;
    window.__phtPasswordFallbackNoted = true;
    console.info(
      "[PHT] Firebase Auth chưa bật đăng nhập Email/Mật khẩu nên tài khoản email đang chạy ở chế độ Local Demo. " +
        "Bật provider Email/Password trong Firebase Console rồi xoá localStorage key 'pht_fb_password_disabled' để dùng Firebase thật."
    );
  }

  function cacheProfile(profile) {
    if (!profile || !profile.uid) return;
    writeJSON(PROFILE_CACHE_PREFIX + profile.uid, {
      uid: profile.uid,
      email: profile.email || "",
      name: profile.name || "",
      role: profile.role || "student",
      className: profile.className || "",
      favoriteConstellation: profile.favoriteConstellation || "polaris",
      joinedClubs: Array.isArray(profile.joinedClubs) ? profile.joinedClubs : [],
      theme: profile.theme || "deep-space",
      lang: profile.lang || "vi"
    });
  }

  function makeProfile(fbUser, defaults) {
    const cached = readJSON(PROFILE_CACHE_PREFIX + fbUser.uid) || {};
    return {
      uid: fbUser.uid,
      email: fbUser.email || cached.email || "",
      name:
        (defaults && defaults.name) ||
        cached.name ||
        fbUser.displayName ||
        (fbUser.email ? fbUser.email.split("@")[0] : "Thành viên PHT"),
      role: (defaults && defaults.role) || cached.role || "student",
      className: (defaults && defaults.className) || cached.className || "",
      favoriteConstellation:
        (defaults && defaults.favoriteConstellation) || cached.favoriteConstellation || "polaris",
      joinedClubs: Array.isArray(defaults && defaults.joinedClubs)
        ? defaults.joinedClubs
        : Array.isArray(cached.joinedClubs)
          ? cached.joinedClubs
          : [],
      theme: cached.theme || document.documentElement.getAttribute("data-theme") || "deep-space",
      lang: window.PHT_I18N_API ? window.PHT_I18N_API.getLanguage() : "vi"
    };
  }

  function isFirestoreUnavailable(err) {
    const code = String((err && err.code) || "");
    const message = String((err && err.message) || "");
    return (
      code === "unavailable" ||
      code === "deadline-exceeded" ||
      code === "cancelled" ||
      code === "failed-precondition" ||
      code === "permission-denied" ||
      code === "not-found" ||
      code === "resource-exhausted" ||
      /client is offline/i.test(message) ||
      /network|offline|unavailable/i.test(message)
    );
  }

  // Firebase trả PASSWORD_LOGIN_DISABLED -> SDK map thành auth/operation-not-allowed
  function isPasswordAuthDisabled(err) {
    const code = String((err && err.code) || "");
    const message = String((err && err.message) || "");
    return (
      code === "auth/operation-not-allowed" ||
      code === "auth/admin-restricted-operation" ||
      code === "auth/configuration-not-found" ||
      /PASSWORD_LOGIN_DISABLED/i.test(message) ||
      /password sign-in is disabled/i.test(message)
    );
  }

  function rememberPasswordAuthDisabled() {
    writeJSON(PASSWORD_AUTH_FLAG, { at: Date.now() });
  }

  function passwordAuthKnownDisabled() {
    const flag = readJSON(PASSWORD_AUTH_FLAG);
    return Boolean(flag && flag.at && Date.now() - flag.at < 24 * 60 * 60 * 1000);
  }

  // -------------------- Initialization --------------------
  function init() {
    if (isFirebaseConfigured()) {
      try {
        if (!window.firebase.apps.length) {
          window.firebase.initializeApp(window.PHT_FIREBASE_CONFIG);
        }
        auth = window.firebase.auth();
        db = window.firebase.firestore();
        mode = "firebase";
        // Phiên trước đã xác định Firestore không dùng được: bỏ qua mạng, dùng dữ liệu cục bộ
        if (firestoreKnownOffline()) warnedFirestore = true;

        auth.onAuthStateChanged(async (fbUser) => {
          if (!fbUser) {
            // Nếu Email/Password chưa bật, tài khoản Local Demo đã đăng nhập vẫn được giữ lại.
            currentUser = passwordAuthKnownDisabled() ? loadLocalProfile() : null;
            notifyAuth();
            return;
          }
          // Hiển thị ngay hồ sơ tạm (từ cache/Google) để header không phải chờ Firestore
          currentUser = makeProfile(fbUser);
          notifyAuth();
          try {
            currentUser = await fetchOrCreateFirestoreProfile(fbUser);
          } catch (err) {
            warnFirestoreOnce();
            currentUser = { ...makeProfile(fbUser), offline: true };
            cacheProfile(currentUser);
          }
          notifyAuth();
        });

        subscribeFirestoreWishes();
        return;
      } catch (err) {
        console.warn("Firebase init fallback to local mode:", err);
      }
    }

    // Local Demo Mode
    mode = "local";
    currentUser = loadLocalProfile();
    notifyAuth();
    notifyWishes(loadLocalWishes());
  }

  async function fetchOrCreateFirestoreProfile(fbUser, defaults) {
    if (isCloudOffline()) {
      const fallback = makeProfile(fbUser, defaults);
      cacheProfile(fallback);
      return { ...fallback, offline: true };
    }

    let snap;
    try {
      snap = await withTimeout(db.collection("users").doc(fbUser.uid).get(), 8000, "Đọc hồ sơ");
    } catch (err) {
      if (!isFirestoreUnavailable(err)) throw err;
      warnFirestoreOnce();
      const fallback = makeProfile(fbUser, defaults);
      cacheProfile(fallback);
      return { ...fallback, offline: true };
    }

    clearFirestoreOffline();

    if (snap.exists) {
      const profile = { uid: fbUser.uid, ...snap.data() };
      cacheProfile(profile);
      return profile;
    }

    const profile = makeProfile(fbUser, defaults);
    try {
      await withTimeout(
        db.collection("users").doc(fbUser.uid).set({
          ...profile,
          updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }),
        8000,
        "Tạo hồ sơ"
      );
    } catch (err) {
      if (!isFirestoreUnavailable(err)) throw err;
      warnFirestoreOnce();
      profile.offline = true;
    }
    cacheProfile(profile);
    return profile;
  }

  function subscribeFirestoreWishes() {
    if (wishUnsubscribe) wishUnsubscribe();
    if (isCloudOffline()) {
      notifyWishes(loadLocalWishes());
      return;
    }
    wishUnsubscribe = db
      .collection("wishes")
      .orderBy("createdAt", "desc")
      .limit(50)
      .onSnapshot(
        (snapshot) => {
          if (!snapshot.metadata || !snapshot.metadata.fromCache) clearFirestoreOffline();
          const list = [];
          snapshot.forEach((doc) => {
            const d = doc.data();
            let dateStr = "";
            if (d.createdAt && typeof d.createdAt.toDate === "function") {
              dateStr = d.createdAt.toDate().toISOString().slice(0, 10);
            } else if (typeof d.createdAt === "string") {
              dateStr = d.createdAt;
            }
            list.push({ id: doc.id, ...d, createdAt: dateStr || new Date().toISOString().slice(0, 10) });
          });
          notifyWishes(list.length ? list : window.PHT_DATA.seedWishes.slice());
        },
        () => {
          warnFirestoreOnce();
          notifyWishes(loadLocalWishes());
        }
      );
  }

  // -------------------- Public Auth API --------------------
  function createLocalAccount({ email, name, role, className, joinedClubs, favoriteConstellation }) {
    return {
      uid: "local-" + Date.now(),
      email,
      name,
      role: role || "student",
      className: className || "",
      favoriteConstellation: favoriteConstellation || "polaris",
      joinedClubs: Array.isArray(joinedClubs) ? joinedClubs : [],
      theme: document.documentElement.getAttribute("data-theme") || "deep-space",
      lang: window.PHT_I18N_API ? window.PHT_I18N_API.getLanguage() : "vi"
    };
  }

  // Hiển thị hồ sơ Firebase ngay (cache/Google) rồi đồng bộ Firestore ở chế độ nền
  function adoptFirebaseUser(fbUser, defaults) {
    const profile = makeProfile(fbUser, defaults);
    cacheProfile(profile);
    currentUser = profile;
    notifyAuth();

    fetchOrCreateFirestoreProfile(fbUser, defaults)
      .then((synced) => {
        if (currentUser && currentUser.uid === synced.uid) {
          currentUser = synced;
          cacheProfile(synced);
          notifyAuth();
        }
      })
      .catch((err) => {
        warnFirestoreOnce();
        console.warn("[PHT] Không đồng bộ được hồ sơ người dùng.", err);
      });

    return currentUser;
  }

  async function registerWithEmail(payload) {
    const { email, password, name, role, className, joinedClubs, favoriteConstellation } = payload;
    const defaults = { name, role, className, joinedClubs, favoriteConstellation };

    if (mode === "firebase" && !passwordAuthKnownDisabled()) {
      try {
        const cred = await auth.createUserWithEmailAndPassword(email, password);
        if (name && cred.user.updateProfile) {
          try {
            await cred.user.updateProfile({ displayName: name });
          } catch (_) {
            // Không chặn đăng ký nếu cập nhật displayName thất bại
          }
        }
        return adoptFirebaseUser(cred.user, defaults);
      } catch (err) {
        if (!isPasswordAuthDisabled(err)) throw err;
        rememberPasswordAuthDisabled();
        notePasswordFallback();
        // Provider bị tắt -> tạo tài khoản Local Demo thay thế
      }
    }

    // Local demo account (never stores password)
    currentUser = createLocalAccount({
      email,
      name,
      role,
      className,
      joinedClubs,
      favoriteConstellation
    });
    saveLocalProfile(currentUser);
    notifyAuth();
    return currentUser;
  }

  async function signInWithEmail({ email, password }) {
    if (mode === "firebase" && !passwordAuthKnownDisabled()) {
      try {
        const cred = await auth.signInWithEmailAndPassword(email, password);
        return adoptFirebaseUser(cred.user);
      } catch (err) {
        if (!isPasswordAuthDisabled(err)) throw err;
        rememberPasswordAuthDisabled();
        notePasswordFallback();
        // Provider bị tắt -> đăng nhập Local Demo thay thế
      }
    }

    const existing = loadLocalProfile();
    if (existing && existing.email && existing.email.toLowerCase() === email.toLowerCase()) {
      currentUser = existing;
    } else {
      currentUser = createLocalAccount({
        email,
        name: email.split("@")[0] || "Học sinh PHT",
        role: "student"
      });
    }
    saveLocalProfile(currentUser);
    notifyAuth();
    return currentUser;
  }

  async function signInWithGoogle() {
    if (mode !== "firebase") {
      throw new Error("FIREBASE_NOT_CONFIGURED");
    }
    const provider = new window.firebase.auth.GoogleAuthProvider();
    const result = await auth.signInWithPopup(provider);
    return adoptFirebaseUser(result.user);
  }

  function signInDemo(demoUser) {
    currentUser = {
      uid: demoUser.uid,
      email: demoUser.email,
      name: demoUser.name,
      role: demoUser.role,
      className: demoUser.className,
      favoriteConstellation: demoUser.favoriteConstellation || "polaris",
      joinedClubs: demoUser.joinedClubs || [],
      theme: document.documentElement.getAttribute("data-theme") || "deep-space",
      lang: window.PHT_I18N_API ? window.PHT_I18N_API.getLanguage() : "vi"
    };
    saveLocalProfile(currentUser);
    notifyAuth();
    return currentUser;
  }

  async function updateProfile(patch) {
    if (!currentUser) return null;
    const allowed = {
      name: String(patch.name !== undefined ? patch.name : currentUser.name).trim().slice(0, 80) || "Thành viên PHT",
      role: (patch.role === "teacher" || (patch.role === undefined && currentUser.role === "teacher")) ? "teacher" : "student",
      className: String(patch.className !== undefined ? patch.className : (currentUser.className || "")).trim().slice(0, 50),
      favoriteConstellation: patch.favoriteConstellation !== undefined ? patch.favoriteConstellation : (currentUser.favoriteConstellation || "polaris"),
      joinedClubs: Array.isArray(patch.joinedClubs !== undefined ? patch.joinedClubs : currentUser.joinedClubs)
        ? (patch.joinedClubs !== undefined ? patch.joinedClubs : currentUser.joinedClubs).slice(0, 20)
        : [],
      theme: patch.theme !== undefined ? patch.theme : (currentUser.theme || "deep-space"),
      lang: patch.lang !== undefined ? patch.lang : (currentUser.lang || "vi")
    };

    // Cập nhật giao diện ngay, không chờ Firestore (tránh treo 5-8 giây khi cloud offline)
    currentUser = { ...currentUser, ...allowed };
    if (mode === "firebase" && !String(currentUser.uid || "").startsWith("local-")) {
      // Hồ sơ Firebase: lưu cache theo uid để lần sau khôi phục
      cacheProfile(currentUser);
    } else {
      saveLocalProfile(currentUser);
    }
    notifyAuth();

    // Đồng bộ lên Firestore ở chế độ nền; lỗi mạng chỉ ghi cảnh báo một lần
    if (mode === "firebase" && auth.currentUser && currentUser.uid === auth.currentUser.uid && !isCloudOffline()) {
      withTimeout(
        db.collection("users").doc(currentUser.uid).set({
          uid: currentUser.uid,
          email: String(currentUser.email || "").slice(0, 120),
          ...allowed,
          updatedAt: window.firebase.firestore.FieldValue.serverTimestamp()
        }),
        5000,
        "Lưu hồ sơ"
      ).catch((err) => {
        if (isFirestoreUnavailable(err)) {
          warnFirestoreOnce();
        } else {
          console.warn("[PHT] Không đồng bộ được hồ sơ lên Firestore.", err);
        }
      });
    }

    return currentUser;
  }

  async function signOut() {
    if (mode === "firebase" && auth.currentUser) {
      try {
        await withTimeout(auth.signOut(), 5000, "Đăng xuất");
      } catch (err) {
        console.warn("[PHT] Không thể đăng xuất khỏi Firebase, đã xoá phiên cục bộ.", err);
      }
    }
    currentUser = null;
    saveLocalProfile(null);
    notifyAuth();
  }

  // -------------------- Wishes API (Memory Orbit) --------------------
  function appendLocalWish({ author, role, constellation, message }) {
    const list = loadLocalWishes();
    list.push({
      id: "w-" + Date.now(),
      uid: currentUser ? currentUser.uid : "guest",
      author: String(author || "Học sinh PHT").slice(0, 60),
      role: (role || "PHT").slice(0, 50),
      constellation,
      message: String(message || "").slice(0, 300),
      createdAt: new Date().toISOString().slice(0, 10),
      x: Math.round(12 + Math.random() * 76),
      y: Math.round(15 + Math.random() * 70)
    });
    saveLocalWishes(list);
    notifyWishes(list);
  }

  async function createWish({ author, role, constellation, message }) {
    if (
      mode === "firebase" &&
      auth.currentUser &&
      currentUser &&
      currentUser.uid === auth.currentUser.uid &&
      !isCloudOffline()
    ) {
      try {
        await withTimeout(
          db.collection("wishes").add({
            uid: auth.currentUser.uid,
            author: String(author || "").slice(0, 60),
            role: (role || "PHT").slice(0, 50),
            constellation,
            message: String(message || "").slice(0, 300),
            createdAt: window.firebase.firestore.FieldValue.serverTimestamp()
          }),
          5000,
          "Gửi lời nhắn"
        );
        return;
      } catch (err) {
        if (!isFirestoreUnavailable(err)) throw err;
        warnFirestoreOnce();
        // Firestore offline: lưu lời nhắn vào bộ nhớ cục bộ
        appendLocalWish({ author, role, constellation, message });
        return;
      }
    }

    if (mode === "firebase" && !currentUser) {
      throw new Error("AUTH_REQUIRED_FOR_FIREBASE_WISH");
    }

    appendLocalWish({ author, role, constellation, message });
  }

  async function deleteWish(wishId) {
    if (
      mode === "firebase" &&
      auth.currentUser &&
      currentUser &&
      currentUser.uid === auth.currentUser.uid &&
      !isCloudOffline()
    ) {
      try {
        await withTimeout(
          db.collection("wishes").doc(wishId).delete(),
          5000,
          "Xoá lời nhắn"
        );
        return;
      } catch (err) {
        if (!isFirestoreUnavailable(err)) throw err;
        warnFirestoreOnce();
      }
    }
    const list = loadLocalWishes().filter((w) => w.id !== wishId);
    saveLocalWishes(list);
    notifyWishes(list);
  }

  function getWishesSync() {
    return loadLocalWishes();
  }

  window.PHT_BACKEND = {
    init,
    getMode: () => mode,
    getCurrentUser: () => currentUser,
    isCloudOffline,
    isPasswordAuthDisabled: () => passwordAuthKnownDisabled(),
    onAuthChange: (cb) => authListeners.push(cb),
    onWishesChange: (cb) => wishListeners.push(cb),
    registerWithEmail,
    signInWithEmail,
    signInWithGoogle,
    signInDemo,
    updateProfile,
    signOut,
    createWish,
    deleteWish,
    getWishesSync
  };
})();
