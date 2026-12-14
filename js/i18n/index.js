// Bộ điều phối đa ngôn ngữ (i18n engine)
(function () {
  const STORAGE_KEY = "pht_lang";
  let currentLang = localStorage.getItem(STORAGE_KEY) || "vi";
  if (!window.PHT_I18N || !window.PHT_I18N[currentLang]) {
    currentLang = "vi";
  }

  function t(key, vars) {
    const dict = (window.PHT_I18N && window.PHT_I18N[currentLang]) || {};
    const fallback = (window.PHT_I18N && window.PHT_I18N.vi) || {};
    let str = dict[key] !== undefined ? dict[key] : (fallback[key] !== undefined ? fallback[key] : key);
    if (vars) {
      Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
      });
    }
    return str;
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      el.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      el.setAttribute("title", t(key));
    });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === currentLang);
    });
  }

  function setLanguage(lang) {
    if (!window.PHT_I18N || !window.PHT_I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem(STORAGE_KEY, lang);
    applyDomTranslations();
    window.dispatchEvent(new CustomEvent("pht:langchange", { detail: { lang } }));
  }

  function getLanguage() {
    return currentLang;
  }

  window.PHT_I18N_API = { t, setLanguage, getLanguage, applyDomTranslations };
})();
