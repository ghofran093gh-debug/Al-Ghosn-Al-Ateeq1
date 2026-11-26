/* =========================================
   footer.js — تفاعلات الفوتر فقط
   (النصوص في index.html، والترجمة في i18n.js)
   - حالة العمل (مفتوح / مغلق) بتوقيت السعودية
   - سنة حقوق النشر
========================================= */
(() => {
  "use strict";

  const status = document.getElementById("footerOpeningStatus");
  const year = document.getElementById("footerYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (!status) return;

  // أوقات العمل: 9:00 – 12:00 و 4:00 – 11:00 مساءً
  const WORKING_PERIODS = [
    { from: 9 * 60, to: 12 * 60 },
    { from: 16 * 60, to: 23 * 60 },
  ];

  function isOpenNow() {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Riyadh",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());

    const hour = Number(parts.find((part) => part.type === "hour").value);
    const minute = Number(parts.find((part) => part.type === "minute").value);
    const now = hour * 60 + minute;

    return WORKING_PERIODS.some(({ from, to }) => now >= from && now < to);
  }

  function updateStatus() {
    const open = isOpenNow();
    const text = GhosnI18n.get(status, open ? "open" : "closed");

    status.textContent = text;
    status.classList.toggle("is-open", open);
    status.classList.toggle("is-closed", !open);
    status.setAttribute("aria-label", text);
  }

  updateStatus();
  document.addEventListener("ghosn:language", updateStatus);
  setInterval(updateStatus, 60000);
})();

/* =========================================
   حركة ظهور كروت الفوتر (Intersection Observer)
   - تدخل الكروت من الجانب أو من الأسفل عند دخولها الشاشة
   - تعود لوضع البداية عند خروجها بالكامل، وتظهر من جديد عند الرجوع
   - الـ CSS في footer.css (data-reveal / data-revealed)
   - بدون JS أو مع تقليل الحركة تبقى الكروت ظاهرة كما هي
========================================= */
(() => {
  "use strict";

  const cards = [...document.querySelectorAll(".section6__card")];
  if (!cards.length || !("IntersectionObserver" in window)) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const STAGGER_MS = 160;

  let observer = null;

  /* اتجاه دخول كل كارت حسب موقعه الفعلي في الشاشة (يدعم RTL/LTR)
     - صف أفقي: الكارت اليمين من اليمين، اليسار من اليسار، والوسط من الأسفل
     - عمود واحد (موبايل): تتناوب بين الجانبين والأسفل */
  function assignDirections() {
    /* offsetLeft/offsetTop لا يتأثران بإزاحة الحركة (translate) فالقياس ثابت */
    const boxes = cards.map((card) => ({
      left: card.offsetLeft,
      right: card.offsetLeft + card.offsetWidth,
      top: card.offsetTop,
      width: card.offsetWidth
    }));
    const sameRow = boxes.every((b) => Math.abs(b.top - boxes[0].top) < 8);

    if (sameRow) {
      const middle = (Math.min(...boxes.map((b) => b.left)) +
        Math.max(...boxes.map((b) => b.right))) / 2;

      cards.forEach((card, i) => {
        const center = boxes[i].left + boxes[i].width / 2;
        const isMiddle = Math.abs(center - middle) < boxes[i].width / 2;

        card.dataset.reveal = isMiddle
          ? "rise"
          : center > middle ? "from-right" : "from-left";
        card.style.setProperty("--reveal-delay", `${i * STAGGER_MS}ms`);
      });
    } else {
      const order = ["from-right", "rise", "from-left"];

      cards.forEach((card, i) => {
        card.dataset.reveal = order[i % order.length];
        card.style.setProperty("--reveal-delay", "0ms");
      });
    }
  }

  function onIntersect(entries) {
    entries.forEach(({ target, isIntersecting, intersectionRatio }) => {
      if (intersectionRatio >= 0.2) {
        /* دخل بشكل كافٍ → حركة الظهور */
        target.setAttribute("data-revealed", "");
      } else if (!isIntersecting) {
        /* خرج بالكامل → إعادة لوضع البداية (لا يظهر أي قفز) */
        target.removeAttribute("data-revealed");
      }
    });
  }

  function start() {
    if (observer) return;

    assignDirections();

    /* عتبتان: 0 لمعرفة الخروج الكامل، و0.2 للدخول */
    observer = new IntersectionObserver(onIntersect, { threshold: [0, 0.2] });
    cards.forEach((card) => observer.observe(card));
  }

  function stop() {
    if (!observer) return;

    observer.disconnect();
    observer = null;

    cards.forEach((card) => {
      card.removeAttribute("data-reveal");
      card.removeAttribute("data-revealed");
      card.style.removeProperty("--reveal-delay");
    });
  }

  function sync() {
    if (reduceMotion.matches) stop();
    else start();
  }

  sync();
  reduceMotion.addEventListener("change", sync);

  /* إعادة توزيع الاتجاهات عند تغيّر التخطيط (تدوير الشاشة / تغيير اللغة) */
  let resizeTimer = null;
  const relayout = () => {
    if (!observer) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(assignDirections, 150);
  };

  window.addEventListener("resize", relayout);
  document.addEventListener("ghosn:language", relayout);
})();
