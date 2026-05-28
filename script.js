"use strict";

// --- Theme ---
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
  });
}

// --- Header scroll + progress bar ---
const header = document.querySelector(".site-header");
const scrollProgress = document.getElementById("scrollProgress");
let ticking = false;

function onScroll() {
  const scrollY = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  if (header) header.classList.toggle("scrolled", scrollY > 40);
  if (scrollProgress) scrollProgress.style.width = (docHeight > 0 ? (scrollY / docHeight) * 100 : 0) + "%";
  ticking = false;
}

window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(onScroll);
    ticking = true;
  }
}, { passive: true });
onScroll();

// --- Mobile nav ---
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open);
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// --- Scroll reveal ---
const revealEls = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
);
revealEls.forEach((el) => revealObserver.observe(el));

// --- Animated counters ---
function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const duration = 1200;
  const start = performance.now();
  function step(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.floor(eased * target);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

document.querySelectorAll("[data-count]").forEach((el) => {
  const obs = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        animateCounter(el);
        obs.disconnect();
      }
    },
    { threshold: 0.5 }
  );
  obs.observe(el);
});

// --- Volunteer role selection ---
const rolesGrid = document.getElementById("rolesGrid");
const roleInput = document.getElementById("roleInput");
const roleSelected = document.getElementById("roleSelected");
const roleLabel = document.getElementById("roleLabel");

const roleNames = {
  mentor: "Mentor",
  teacher: "Workshop Leader",
  events: "Event Volunteer",
  remote: "Remote Support",
};

if (rolesGrid) {
  rolesGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".role-card");
    if (!card) return;

    rolesGrid.querySelectorAll(".role-card").forEach((c) => c.classList.remove("is-selected"));
    card.classList.add("is-selected");

    const role = card.dataset.role;
    if (roleInput) roleInput.value = role;
    if (roleLabel) roleLabel.textContent = roleNames[role] || role;
    if (roleSelected) roleSelected.hidden = false;
  });
}

// --- Volunteer form ---
const volunteerForm = document.getElementById("volunteerForm");
if (volunteerForm) {
  const formSuccess = document.getElementById("formSuccess");
  const submitBtn = document.getElementById("submitBtn");

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("nameError"),
      validate: (v) => (!v.trim() ? "Please enter your name." : v.trim().length < 2 ? "Name too short." : ""),
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("emailError"),
      validate: (v) => {
        if (!v.trim()) return "Please enter your email.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Invalid email address.";
      },
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("messageError"),
      validate: (v) => (!v.trim() ? "Please tell us why you want to join." : v.trim().length < 10 ? "Please write at least 10 characters." : ""),
    },
  };

  function showError(key, msg) {
    const { input, error } = fields[key];
    input.classList.toggle("invalid", Boolean(msg));
    error.textContent = msg;
  }

  function validateForm() {
    let ok = true;
    for (const key of Object.keys(fields)) {
      const msg = fields[key].validate(fields[key].input.value);
      showError(key, msg);
      if (msg) ok = false;
    }
    if (ok && roleInput && !roleInput.value) {
      alert("Please select a volunteer role above.");
      ok = false;
    }
    return ok;
  }

  Object.values(fields).forEach(({ input }) => {
    input.addEventListener("input", () => showError(input.id, ""));
  });

  volunteerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const btnText = submitBtn.querySelector(".btn-text");
    const loader = submitBtn.querySelector(".btn-loader");
    submitBtn.disabled = true;
    btnText.hidden = true;
    loader.hidden = false;

    setTimeout(() => {
      volunteerForm.hidden = true;
      formSuccess.hidden = false;
      submitBtn.disabled = false;
      btnText.hidden = false;
      loader.hidden = true;
      formSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 700);
  });
}
