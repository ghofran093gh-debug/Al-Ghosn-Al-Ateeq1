/* =========================================
   favorites.js — صفحة المفضلة (تفاعلات فقط)
   - قراءة المفضلة من localStorage وعرضها بقالب HTML
   - النصوص والترجمة في favorites.html و i18n.js
========================================= */

const STORAGE_KEY = "ghosn-alateeq-favorites";

const i18n = window.GhosnI18n;

/* قراءة المفضلة */
function getFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/* حفظ المفضلة */
function saveFavorites(favorites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

/* تحويل مسار الصورة */
function getImageUrl(src) {
  if (!src) return "";

  try {
    if (/^(https?:|data:|blob:|\/)/i.test(src)) {
      return new URL(src, window.location.origin).href;
    }

    return new URL(
      src,
      new URL("./FurniturePage/Fu.html", window.location.href)
    ).href;
  } catch {
    return src;
  }
}

/* عدد القطع */
function getCountText(count, counter) {
  const word = count === 1 && i18n.lang === "en" ? "piece" : "pieces";

  return `${count} ${i18n.get(counter, word)}`;
}

/* إنشاء وعرض المنتجات */
function renderFavorites() {
  const grid = document.getElementById("favorites-grid");
  const empty = document.getElementById("favorites-empty");
  const count = document.getElementById("favorites-count");
  const template = document.getElementById("favorite-card-template");

  if (!grid || !empty || !count || !template) return;

  const favorites = getFavorites();

  grid.innerHTML = "";
  count.textContent = getCountText(favorites.length, count);

  if (favorites.length === 0) {
    empty.hidden = false;
    return;
  }

  empty.hidden = true;

  const removeLabel = i18n.get(template, "remove");
  const defaultName = i18n.get(template, "defaultName");
  const imageError = i18n.get(template, "imageError");

  favorites.forEach(item => {
    const card = template.content.firstElementChild.cloneNode(true);

    const image = card.querySelector("img");
    image.src = getImageUrl(item.src);
    image.alt = item.alt || item.name || defaultName;

    image.addEventListener("error", () => {
      image.alt = imageError;
    }, { once: true });

    const removeButton = card.querySelector(".favorite-remove");
    removeButton.setAttribute("aria-label", removeLabel);
    removeButton.title = removeLabel;

    removeButton.addEventListener("click", () => {
      const updated = getFavorites();

      const itemIndex = updated.findIndex(
        favorite => favorite.src === item.src
      );

      if (itemIndex !== -1) {
        updated.splice(itemIndex, 1);
        saveFavorites(updated);
      }

      renderFavorites();
    });

    card.querySelector("h3").textContent = item.name || defaultName;
    card.querySelector("p").textContent = item.text || item.description || "";

    grid.appendChild(card);
  });
}

/* تشغيل الصفحة */
document.addEventListener("DOMContentLoaded", () => {
  renderFavorites();

  /* إعادة العرض عند تغيير اللغة */
  document.addEventListener("ghosn:language", renderFavorites);
});

/* تحديث القائمة عند تغييرها من تبويب آخر */
window.addEventListener("storage", event => {
  if (event.key === STORAGE_KEY) {
    renderFavorites();
  }
});
