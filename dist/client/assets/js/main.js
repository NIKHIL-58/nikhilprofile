const root = document.documentElement;
const header = document.querySelector(".site-header");
const themeToggle = document.getElementById("themeToggle");

const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = [...document.querySelectorAll("main section[id]")];

document.getElementById("year").textContent = new Date().getFullYear();

function syncThemeIcon() {
  const isDark = root.dataset.theme === "dark";
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#080b12" : "#fafbfe";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
  themeToggle.title = isDark ? "Switch to light theme" : "Switch to dark theme";
}

syncThemeIcon();

const motionToggle = document.querySelector(".motion-toggle");
motionToggle.hidden = false;
motionToggle.addEventListener("click", () => {
  const paused = motionToggle.closest(".hero-art").classList.toggle("is-paused");
  const label = paused ? "Play animation" : "Pause animation";
  motionToggle.setAttribute("aria-label", label);
  motionToggle.title = label;
});

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  try { localStorage.setItem("portfolio-theme", nextTheme); } catch { /* Session only. */ }
  syncThemeIcon();
});

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  siteNav.classList.remove("open");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(willOpen));
  menuToggle.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
  siteNav.classList.toggle("open", willOpen);
  document.body.classList.toggle("menu-open", willOpen);
});

navLinks.forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && siteNav.classList.contains("open")) { closeMenu(); menuToggle.focus(); } });
window.addEventListener("resize", () => { if (window.innerWidth > 1000) closeMenu(); });

function updateHeader() { header.classList.toggle("scrolled", window.scrollY > 12); }
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

document.addEventListener("click", (event) => {
  if (!siteNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
});
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 3;
  const current = atEnd ? sections.at(-1) : sections.filter(section =>
    section.getBoundingClientRect().top <= header.offsetHeight + 100).at(-1);
  for (const link of navLinks) {
    const active = link.hash === "#" + current?.id;
    if (active === link.hasAttribute("aria-current")) continue;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", highlightSection, { passive: true });
window.addEventListener("resize", highlightSection);
highlightSection();

const preview = document.getElementById("preview");
document.querySelectorAll(".project-art").forEach((button) => {
  button.addEventListener("click", () => {
    const source = button.querySelector("img");
    const image = preview.querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    preview.showModal();
  });
});
preview.addEventListener("click", event => {
  if (event.target === preview) preview.close();
});

const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const emailDraft = document.getElementById("emailDraft");
const submitButton = contactForm.querySelector('button[type="submit"]');

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const payload = Object.fromEntries(new FormData(contactForm));
  if (payload.botcheck) return;
  submitButton.disabled = true;
  emailDraft.hidden = true;
  formStatus.className = "form-status";
  formStatus.textContent = "Sending your message…";

  try {
    const response = await fetch(contactForm.action, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Form delivery service unavailable");
    const result = await response.json();
    if (result.success !== true) {
      throw new Error("Form delivery was not confirmed");
    }
    contactForm.reset();
    formStatus.className = "form-status success";
    formStatus.textContent = "Thanks. Your message was submitted.";
  } catch {
    const body = `Name: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`;
    emailDraft.href = `mailto:nikhildubey183@gmail.com?subject=${encodeURIComponent(payload.subject)}&body=${encodeURIComponent(body)}`;
    emailDraft.hidden = false;
    formStatus.className = "form-status error";
    formStatus.textContent = "Delivery could not be confirmed. Your message is still here, and you can open it in your email app.";
  } finally {
    submitButton.disabled = false;
  }
});
