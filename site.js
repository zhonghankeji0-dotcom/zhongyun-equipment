const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const mobileMenu = document.querySelector(".mobile-nav");

mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.open = false;
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileMenu.open) {
    mobileMenu.open = false;
    mobileMenu.querySelector("summary").focus();
  }
});

document.addEventListener("click", (event) => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) {
    mobileMenu.open = false;
  }
});

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("reveal-in");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });

  document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));
}

const progressBar = document.querySelector(".reading-progress");
const header = document.querySelector(".site-header");
const navigation = [...document.querySelectorAll(".desktop-nav a")].map((link) => ({
  link,
  section: document.querySelector(link.hash)
}));
let frame = 0;

function updateNavigation() {
  frame = 0;
  const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = pageHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / pageHeight)) : 0;
  progressBar.style.transform = "scaleX(" + progress + ")";

  const marker = header.offsetHeight + window.innerHeight * 0.26;
  const passedSections = navigation.filter(({ section }) => section.getBoundingClientRect().top <= marker);
  const current = passedSections.at(-1);
  for (const item of navigation) {
    if (item === current) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}

function onViewportChange() {
  if (!frame) frame = requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", onViewportChange, { passive: true });
window.addEventListener("resize", onViewportChange);
window.addEventListener("load", onViewportChange);
onViewportChange();

const track = document.querySelector("#layout-track");
const controls = document.querySelector(".slider-controls");
const [previous, next] = controls.querySelectorAll("button");

function updateSlider() {
  const maxScroll = track.scrollWidth - track.clientWidth;
  previous.setAttribute("aria-disabled", String(track.scrollLeft < 2));
  next.setAttribute("aria-disabled", String(track.scrollLeft >= maxScroll - 2));
}

function moveSlider(event) {
  const button = event.currentTarget;
  if (button.getAttribute("aria-disabled") === "true") return;

  const firstCard = track.firstElementChild;
  const stride = firstCard.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
  track.scrollBy({
    left: stride * Number(button.dataset.shift),
    behavior: prefersReducedMotion.matches ? "instant" : "smooth"
  });
}

for (const button of [previous, next]) button.addEventListener("click", moveSlider);
track.addEventListener("scroll", updateSlider, { passive: true });
window.addEventListener("resize", updateSlider);
controls.hidden = false;
updateSlider();
