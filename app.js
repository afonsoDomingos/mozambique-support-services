// Mobile nav toggle
(function () {
  const toggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (!toggle || !navLinks) return;

  toggle.addEventListener("click", function () {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      navLinks.classList.remove("open");
    });
  });
})();

// Core Values interactive tabs
(function () {
  const tabs = document.querySelectorAll(".value-tab");
  const desc = document.getElementById("valueDesc");
  if (!desc || !tabs.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        t.classList.remove("active");
      });
      tab.classList.add("active");
      desc.style.opacity = "0";
      setTimeout(function () {
        desc.textContent = tab.getAttribute("data-desc") || "";
        desc.style.opacity = "1";
      }, 150);
    });
  });
})();

// Appointment form mailto with input sanitization
(function () {
  const form = document.getElementById("formAppointment");
  if (!form) return;

  function sanitizeField(value, maxLen) {
    return String(value || "")
      .replace(/[\r\n\x00-\x1F\x7F]/g, " ")
      .trim()
      .slice(0, maxLen);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const name = sanitizeField(document.getElementById("appName").value, 100);
    const email = sanitizeField(document.getElementById("appEmail").value, 150);
    const phone = sanitizeField(document.getElementById("appPhone").value, 30);

    if (!name || !email) return;

    const subject = encodeURIComponent("Appointment Request from " + name);
    const body = encodeURIComponent(
      "Name: " + name + "\nEmail: " + email + "\nPhone: " + (phone || "Not provided")
    );

    window.location.href =
      "mailto:info@msservices.co.mz,sales@msservices.co.mz?subject=" + subject + "&body=" + body;

    const status = document.getElementById("appointmentStatus");
    if (status) {
      status.style.display = "block";
    }
    form.reset();
  });
})();

// Scroll reveal animations
(function () {
  const targets = document.querySelectorAll(".reveal");
  document.querySelectorAll(".services-grid .service-card").forEach(function (card, idx) {
    card.style.transitionDelay = (idx % 4) * 70 + "ms";
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach(function (el) {
      el.classList.add("visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  targets.forEach(function (el) {
    observer.observe(el);
  });
})();

// Scroll progress bar, sticky header shadow, back-to-top, and active nav link
(function () {
  const progressBar = document.getElementById("scrollProgress");
  const header = document.getElementById("siteHeader");
  const backToTop = document.getElementById("backToTop");
  const sections = document.querySelectorAll("main section[id], footer[id]");
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = percent + "%";

    if (header) header.classList.toggle("scrolled", scrollTop > 20);
    if (backToTop) backToTop.classList.toggle("show", scrollTop > 450);

    let currentId = "home";
    sections.forEach(function (sec) {
      if (scrollTop >= sec.offsetTop - 160) {
        currentId = sec.getAttribute("id");
      }
    });

    navAnchors.forEach(function (link) {
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  onScroll();
})();

// Ensure hero background video autoplays
(function () {
  const video = document.getElementById("heroVideo");
  if (!video) return;
  video.muted = true;
  const tryPlay = function () {
    const p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch(function () {});
    }
  };
  if (video.readyState >= 2) {
    tryPlay();
  } else {
    video.addEventListener("canplay", tryPlay, { once: true });
  }
  tryPlay();
})();
