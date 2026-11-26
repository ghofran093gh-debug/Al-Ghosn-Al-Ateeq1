/* =========================================
   index.js — تفاعلات الهيدر فقط (السلايدر)
   النصوص واللغة في HTML و i18n.js، والصور في index.css
========================================= */

const HOLD_MS = 4000;
const FADE_MS = 1400;

const slidesElements = [...document.querySelectorAll(".hero__slide")];
const dots = [...document.querySelectorAll(".hero__dot")];

let active = 0;
let busy = false;
let holdTimer = null;
let leaveTimer = null;
let animationFrame = null;
let progressStart = null;

// Update progress indicator
function startProgress() {
  cancelAnimationFrame(animationFrame);

  progressStart = performance.now();

  function tick(now) {
    const percentage = Math.min(
      ((now - progressStart) / HOLD_MS) * 100,
      100
    );

    const fill = dots[active]?.querySelector(".hero__dot-fill");

    if (fill) {
      fill.style.width = `${percentage}%`;
    }

    if (percentage < 100) {
      animationFrame = requestAnimationFrame(tick);
    }
  }

  animationFrame = requestAnimationFrame(tick);
}

// Update active dot
function updateDots() {
  dots.forEach((dot, index) => {
    dot.classList.toggle("hero__dot--active", index === active);

    if (index === active) {
      dot.setAttribute("aria-current", "true");

      let fill = dot.querySelector(".hero__dot-fill");

      if (!fill) {
        fill = document.createElement("span");
        fill.className = "hero__dot-fill";
        dot.appendChild(fill);
      }

      fill.style.width = "0%";
    } else {
      dot.removeAttribute("aria-current");
      const fill = dot.querySelector(".hero__dot-fill");
      if (fill) fill.remove();
    }
  });
}

// Schedule next slide
function scheduleHold() {
  clearTimeout(holdTimer);

  holdTimer = setTimeout(() => {
    advanceTo((active + 1) % slidesElements.length);
  }, HOLD_MS);
}

// Change slide
function advanceTo(next) {
  if (busy || next === active) return;

  busy = true;

  const previous = active;
  active = next;

  slidesElements.forEach((slide, index) => {
    slide.removeAttribute("data-state");

    if (index === active) slide.dataset.state = "active";
    if (index === previous) slide.dataset.state = "leaving";
  });

  updateDots();
  startProgress();

  clearTimeout(leaveTimer);

  leaveTimer = setTimeout(() => {
    slidesElements[previous].removeAttribute("data-state");
    busy = false;
    scheduleHold();
  }, FADE_MS + 40);
}

// Slide indicator click
dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const index = Number(dot.dataset.slide);

    if (index === active || busy) return;

    clearTimeout(holdTimer);
    advanceTo(index);
  });
});

// Start
updateDots();
startProgress();
scheduleHold();

// Cleanup if the page is unloaded
window.addEventListener("beforeunload", () => {
  clearTimeout(holdTimer);
  clearTimeout(leaveTimer);
  cancelAnimationFrame(animationFrame);
});
