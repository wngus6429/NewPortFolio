"use strict";

document.documentElement.classList.add("js");

// Preserve meaningful static content when JavaScript is unavailable.
const translations = [...document.querySelectorAll("[data-ko]")].map(
  (element) => ({
    element,
    ja: element.textContent,
    ko: element.dataset.ko,
  }),
);
const translatedLabels = [...document.querySelectorAll("[data-ko-label]")].map(
  (element) => ({
    element,
    ja: element.getAttribute("aria-label"),
    ko: element.dataset.koLabel,
  }),
);
const languageButtons = document.querySelectorAll("[data-language]");
const navigation = document.querySelector(".main-nav");
const menuToggle = document.querySelector(".menu-toggle");
const copyFeedback = document.querySelector("#copy-feedback");
let language = "ja";
let feedbackTimer;

function setMenu(open, returnFocus = false) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    language === "ko"
      ? open
        ? "메뉴 닫기"
        : "메뉴 열기"
      : open
        ? "メニューを閉じる"
        : "メニューを開く",
  );
  if (returnFocus) menuToggle.focus();
}

function setLanguage(nextLanguage) {
  language = nextLanguage === "ko" ? "ko" : "ja";
  document.documentElement.lang = language;
  translations.forEach(({ element, ...copy }) => {
    element.textContent = copy[language];
  });
  translatedLabels.forEach(({ element, ...copy }) => {
    element.setAttribute("aria-label", copy[language]);
  });
  languageButtons.forEach((button) =>
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.language === language),
    ),
  );
  document.querySelector('meta[name="description"]').content =
    language === "ko"
      ? "개발자 박주현의 포트폴리오. Next.js·NestJS 기반 Study-Board, AWS Certified Solutions Architect – Professional 자격과 비즈니스 시스템 개발 경험을 소개합니다."
      : "Park Juhyunのポートフォリオ。Study-Boardの設計と実装、AWS Certified Solutions Architect – Professional、業務システムの開発経験を紹介します。";
  copyFeedback.textContent = "";
  setMenu(false);
  try {
    localStorage.setItem("portfolio-language", language);
  } catch {
    /* Storage may be disabled. */
  }
}

let savedLanguage;
try {
  savedLanguage = localStorage.getItem("portfolio-language");
} catch {
  /* Use Japanese. */
}
setLanguage(savedLanguage);
languageButtons.forEach((button) =>
  button.addEventListener("click", () => setLanguage(button.dataset.language)),
);

menuToggle.addEventListener("click", () =>
  setMenu(menuToggle.getAttribute("aria-expanded") !== "true"),
);
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".site-header")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle.getAttribute("aria-expanded") === "true"
  )
    setMenu(false, true);
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest(".site-header")) setMenu(false);
});
window
  .matchMedia("(min-width: 641px)")
  .addEventListener("change", () => setMenu(false));

// Native anchors handle navigation; the observer only adds active-section context.
const navLinks = [...navigation.querySelectorAll('a[href^="#"]')];
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          if (link.hash === "#" + entry.target.id)
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-15% 0px -50% 0px", threshold: 0 },
  );
  document
    .querySelectorAll("#home, #work, #expertise, #about, #contact")
    .forEach((section) => observer.observe(section));
}

const architectureTabs = [...document.querySelectorAll('[role="tab"]')];
function activateTab(tab, focus = false) {
  architectureTabs.forEach((item) => {
    const active = item === tab;
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute("aria-controls")).hidden =
      !active;
  });
  if (focus) tab.focus();
}
architectureTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    let target;
    if (event.key === "ArrowRight")
      target = (index + 1) % architectureTabs.length;
    if (event.key === "ArrowLeft")
      target = (index - 1 + architectureTabs.length) % architectureTabs.length;
    if (event.key === "Home") target = 0;
    if (event.key === "End") target = architectureTabs.length - 1;
    if (target !== undefined) {
      event.preventDefault();
      activateTab(architectureTabs[target], true);
    }
  });
});

document.querySelector("#copy-email").addEventListener("click", async () => {
  const copyLanguage = language;
  try {
    await navigator.clipboard.writeText("wngus6429@gmail.com");
    if (copyLanguage !== language) return;
    copyFeedback.textContent =
      language === "ko"
        ? "이메일을 복사했습니다."
        : "メールアドレスをコピーしました。";
  } catch {
    if (copyLanguage !== language) return;
    copyFeedback.textContent =
      language === "ko"
        ? "주소를 선택해 복사하거나 이메일 링크를 눌러 주세요."
        : "アドレスを選択してコピーするか、メールリンクをご利用ください。";
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    copyFeedback.textContent = "";
  }, 5000);
});
document.querySelector("#copyright-year").textContent =
  new Date().getFullYear();
