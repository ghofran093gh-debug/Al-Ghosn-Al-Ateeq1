/* =========================================
   SECTION 2 — تفاعلات فقط
   (المحتوى والنصوص في index.html، والصور في section2.css)
========================================= */

(() => {
  const section = document.querySelector(".section2");
  if (!section) return;

  const backgrounds = section.querySelectorAll(".section2__background");
  if (!backgrounds.length) return;

  /* تبديل صور الصالون كل خمس ثوانٍ */
  let activeImage = 0;

  setInterval(() => {
    backgrounds[activeImage].classList.remove("is-active");

    activeImage = (activeImage + 1) % backgrounds.length;

    backgrounds[activeImage].classList.add("is-active");
  }, 5000);
})();
