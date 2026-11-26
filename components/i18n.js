/* =========================================
   i18n.js — تبديل اللغة (عربي / English) لكل الصفحات
   النصوص نفسها موجودة في الـ HTML، وهذا الملف فقط يبدّل بينها.

   طريقة الاستخدام في الـ HTML:
   data-en="English text"        → يبدّل نص العنصر
   data-en-aria-label="..."      → يبدّل aria-label  (وكذلك alt / title / lang / dir / href)
   data-lang-class="hero"        → يبدّل الكلاس hero--ar / hero--en
   data-lang-toggle              → زر تبديل اللغة
   data-xxx + data-xxx-en        → نصوص يقرؤها الجافا عبر GhosnI18n.get(el, "xxx")
========================================= */
(() => {
  "use strict";

  const KEY = "ghosn-alateeq-language";
  const ATTRS = ["aria-label", "alt", "title", "lang", "dir", "href"];
  const SELECTOR = ["[data-en]"]
    .concat(ATTRS.map((a) => `[data-en-${a}]`))
    .join(",");

  const originals = new WeakMap();
  let lang = read();

  function read() {
    try {
      return localStorage.getItem(KEY) === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  }

  function record(el) {
    if (originals.has(el)) return originals.get(el);
    const rec = {
      text: el.hasAttribute("data-en") ? el.textContent : null,
      attrs: {},
    };
    ATTRS.forEach((a) => {
      if (el.hasAttribute(`data-en-${a}`)) rec.attrs[a] = el.getAttribute(a);
    });
    originals.set(el, rec);
    return rec;
  }

  function setAttr(el, name, value) {
    if (value === null || value === undefined) el.removeAttribute(name);
    else el.setAttribute(name, value);
  }

  function apply(next) {
    lang = next === "en" ? "en" : "ar";
    const en = lang === "en";

    document.querySelectorAll(SELECTOR).forEach((el) => {
      const rec = record(el);

      if (rec.text !== null) {
        el.textContent = en ? el.getAttribute("data-en") : rec.text;
      }

      ATTRS.forEach((a) => {
        if (a in rec.attrs) {
          setAttr(el, a, en ? el.getAttribute(`data-en-${a}`) : rec.attrs[a]);
        }
      });
    });

    document.querySelectorAll("[data-lang-class]").forEach((el) => {
      const base = el.dataset.langClass;
      el.classList.toggle(`${base}--ar`, !en);
      el.classList.toggle(`${base}--en`, en);
    });

    document.dispatchEvent(new CustomEvent("ghosn:language", { detail: { lang } }));
  }

  function change(next) {
    apply(next);
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* اللغة تعمل حتى لو التخزين غير متاح */
    }
  }

  /* النص العربي الأصلي لعنصر (أو لخاصية) قبل التبديل */
  function original(el, attr) {
    const rec = originals.get(el);
    if (attr) return rec && attr in rec.attrs ? rec.attrs[attr] : el.getAttribute(attr);
    return rec && rec.text !== null ? rec.text : el.textContent;
  }

  /* قراءة data-name أو data-name-en حسب اللغة الحالية */
  function get(el, name) {
    const en = el.dataset[`${name}En`];
    return lang === "en" && en !== undefined ? en : el.dataset[name];
  }

  window.GhosnI18n = { get lang() { return lang; }, get, original };

  function init() {
    document.querySelectorAll(SELECTOR).forEach(record);
    apply(lang);

    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => change(lang === "ar" ? "en" : "ar"));
    });

    /* متابعة تغيير اللغة من تبويب آخر */
    window.addEventListener("storage", (e) => {
      if (e.key === KEY && (e.newValue === "ar" || e.newValue === "en")) {
        apply(e.newValue);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
