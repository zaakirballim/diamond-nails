const menuToggle = document.querySelector(".menu-toggle");
const primaryMenu = document.querySelector("#primary-menu");
const backToTop = document.querySelector(".back-to-top");
const cookieNotice = document.querySelector("#cookie-notice");
const acceptCookies = document.querySelector("#accept-cookies");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("p");
const lightboxClose = lightbox.querySelector(".lightbox-close");
const contactForm = document.querySelector("#contact-form");

document.documentElement.classList.add("js");
document.querySelector("#year").textContent = new Date().getFullYear();

menuToggle.addEventListener("click", () => {
  const isOpen = primaryMenu.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

primaryMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    primaryMenu.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

const revealElements = document.querySelectorAll(".reveal");
revealElements.forEach((element) => revealObserver.observe(element));

function revealVisibleElements() {
  revealElements.forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      element.classList.add("is-visible");
    }
  });
}

requestAnimationFrame(revealVisibleElements);
window.addEventListener("load", revealVisibleElements);

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("is-visible", window.scrollY > 700);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    const image = item.querySelector("img");
    lightboxImage.src = item.dataset.full;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = item.dataset.caption;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightboxClose.focus();
  });
});

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

if (!localStorage.getItem("diamondNailsCookiesAccepted")) {
  cookieNotice.classList.add("is-visible");
}

acceptCookies.addEventListener("click", () => {
  localStorage.setItem("diamondNailsCookiesAccepted", "true");
  cookieNotice.classList.remove("is-visible");
});

function setError(field, message) {
  const row = field.closest(".form-row");
  const error = row.querySelector(".error-message");
  error.textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateField(field) {
  const value = field.value.trim();

  if (field.hasAttribute("required") && !value) {
    setError(field, "This field is required.");
    return false;
  }

  if (field.minLength > 0 && value.length < field.minLength) {
    setError(field, `Please enter at least ${field.minLength} characters.`);
    return false;
  }

  if (field.type === "tel" && !/^[0-9+\s()-]{7,}$/.test(value)) {
    setError(field, "Please enter a valid phone number.");
    return false;
  }

  setError(field, "");
  return true;
}

contactForm.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = Array.from(contactForm.querySelectorAll("input, select, textarea"));
  const results = fields.map(validateField);
  const isValid = results.every(Boolean);
  const status = contactForm.querySelector(".form-status");

  if (!isValid) {
    status.textContent = "Please check the highlighted fields.";
    return;
  }

  const data = new FormData(contactForm);
  const message = encodeURIComponent(
    `Hi Diamond Nails, my name is ${data.get("name")}. I am interested in ${data.get("service")}. ${data.get("message")} My number is ${data.get("phone")}.`
  );

  status.textContent = "Thanks. Opening WhatsApp so Diamond Nails can receive your enquiry.";
  window.open(`https://wa.me/27676640651?text=${message}`, "_blank", "noopener");
  contactForm.reset();
});
