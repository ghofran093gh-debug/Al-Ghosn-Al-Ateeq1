/* =========================================
   AL GHOSN ALATEEQ — صفحة المفروشات
   تفاعلات فقط: المفضلة + تكبير الصور + روابط واتساب
   (النصوص والترجمة في Fu.html و ../i18n.js)
========================================= */

(() => {
  "use strict";

  const FAVORITES_KEY = "ghosn-alateeq-favorites";
  const WHATSAPP_NUMBER = "966559914470";

  const page = document.querySelector(".furniture");
  if (!page) return;

  const i18n = window.GhosnI18n;

  /* =========================================
     FAVORITES
  ========================================= */

  function getFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY));

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveFavorites(favorites) {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }

  function toggleFavorite(item) {
    let favorites = getFavorites();

    const exists = favorites.some((favorite) => favorite.src === item.src);

    if (exists) {
      favorites = favorites.filter((favorite) => favorite.src !== item.src);
    } else {
      favorites.push(item);
    }

    saveFavorites(favorites);
    return favorites;
  }

  function updateHeart(button, active) {
    button.classList.toggle("is-active", active);
    button.textContent = active ? "♥" : "♡";

    button.setAttribute("aria-pressed", String(active));
    button.setAttribute(
      "aria-label",
      i18n.get(page, active ? "remove" : "add")
    );
  }

  function initializeFavorites() {
    const favorites = getFavorites();

    document.querySelectorAll(".furniture__card").forEach((card) => {
      const image = card.querySelector("img");
      const heart = card.querySelector(".furniture__heart");
      const name = card.querySelector(".furniture__name");
      const description = card.querySelector(".furniture__desc");

      if (!image || !heart) return;

      /* تُحفظ المفضلة دائماً بالنص العربي الأصلي */
      const item = {
        src: image.src,
        name: (name && i18n.original(name).trim()) || i18n.original(image, "alt"),
        text: (description && i18n.original(description).trim()) || "",
        alt: i18n.original(image, "alt")
      };

      updateHeart(
        heart,
        favorites.some((favorite) => favorite.src === item.src)
      );

      heart.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const active = toggleFavorite(item).some(
          (favorite) => favorite.src === item.src
        );

        updateHeart(heart, active);
      });
    });
  }

  /* =========================================
     WHATSAPP — الرابط يعتمد على اسم القطعة ورابط صورتها
  ========================================= */

  function buildWhatsAppUrl(message) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function updateWhatsAppLinks() {
    document.querySelectorAll(".furniture__card").forEach((card) => {
      const image = card.querySelector("img");
      const name = card.querySelector(".furniture__name");

      if (!image || !name) return;

      const itemName = name.textContent.trim();

      card.querySelectorAll("[data-wa]").forEach((link) => {
        const intro = i18n.get(page, `${link.dataset.wa}Message`);

        const message = `
${intro}

${itemName}

${image.src}

Al Ghosn Alateeq.
        `.trim();

        link.href = buildWhatsAppUrl(message);
        link.setAttribute(
          "aria-label",
          `${link.textContent}: ${itemName}`
        );
      });
    });
  }

  /* =========================================
     عند تغيير اللغة
  ========================================= */

  function refreshLanguage() {
    document.querySelectorAll(".furniture__heart").forEach((heart) => {
      updateHeart(heart, heart.classList.contains("is-active"));
    });

    updateWhatsAppLinks();
  }

  /* =========================================
     LIGHTBOX
  ========================================= */

  function openLightbox(imageElement) {
    const lightbox = document.getElementById("furniture-lightbox");
    const lightboxImage = document.getElementById("lightbox-image");

    if (!lightbox || !lightboxImage) return;

    lightboxImage.src = imageElement.src;
    lightboxImage.alt = imageElement.alt;

    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    const lightbox = document.getElementById("furniture-lightbox");
    const lightboxImage = document.getElementById("lightbox-image");

    if (!lightbox) return;

    lightbox.hidden = true;

    if (lightboxImage) {
      lightboxImage.src = "";
    }

    document.body.style.overflow = "";
  }

  function initializeLightbox() {
    const lightbox = document.getElementById("furniture-lightbox");
    const closeButton = document.getElementById("lightbox-close");

    document.querySelectorAll(".furniture__card img").forEach((image) => {
      image.addEventListener("click", () => {
        openLightbox(image);
      });
    });

    if (closeButton) {
      closeButton.addEventListener("click", closeLightbox);
    }

    if (lightbox) {
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeLightbox();
      }
    });
  }

  /* =========================================
     INITIALIZE
  ========================================= */

  function init() {
    initializeFavorites();
    initializeLightbox();
    refreshLanguage();

    document.addEventListener("ghosn:language", refreshLanguage);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
