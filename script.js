const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// Year
const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav toggle
const toggleBtn = $(".nav-toggle");
const nav = $("#primary-nav");
if (toggleBtn && nav) {
  const setExpanded = (expanded) => {
    toggleBtn.setAttribute("aria-expanded", String(expanded));
    nav.classList.toggle("is-open", expanded);
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.contains("is-open");
    setExpanded(!isOpen);
  });

  // Close on link click
  $$(".nav-link", nav).forEach((a) => {
    a.addEventListener("click", () => setExpanded(false));
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    const target = e.target;
    if (toggleBtn.contains(target)) return;
    if (nav.contains(target)) return;
    setExpanded(false);
  });
}

// Smooth scrolling (native-ish)
if ("scrollBehavior" in document.documentElement.style === false) {
  // no-op (browser may not support; still fine)
} else {
  document.documentElement.style.scrollBehavior = "smooth";
}

// Floating scroll-to-top visibility + smooth behavior
const floatingTop = $(".floating-scroll");
if (floatingTop) {
  const onScroll = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    const show = window.scrollY > 450;
    floatingTop.style.setProperty("--scroll-progress", progress.toFixed(1));
    floatingTop.style.display = show ? "flex" : "none";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  floatingTop.addEventListener("click", (e) => {
    e.preventDefault();
    document.body.classList.add("is-returning-top");
    document.querySelector("#home")?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      document.body.classList.remove("is-returning-top");
    }, 850);
  });
}

// Sliding portfolio section effect (swipe-in)
const sectionEls = $$("main > section.section");
if (sectionEls.length) {
  sectionEls.forEach((s) => s.classList.add("is-swipe-in"));

  const io3 = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io3.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.16 }
  );

  sectionEls.forEach((s) => io3.observe(s));
}

// Reveal animations
const revealEls = $$(".reveal");
if (revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => io.observe(el));
}

// Animate progress bars when visible
const progressBars = $$(".progress .bar");
if (progressBars.length) {
  progressBars.forEach((bar) => {
    bar.style.width = "0%";
  });

  const io2 = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const p = bar.getAttribute("style").match(/--p:\s*([^;]+);/);
          // Fallback: read computed var isn't trivial; parse from inline style
          const pct = p ? p[1].trim() : "0%";
          bar.style.width = pct;
          io2.unobserve(bar);
        }
      }
    },
    { threshold: 0.18 }
  );

  progressBars.forEach((bar) => io2.observe(bar));
}

// Contact form: opens the visitor's email app with the message filled in.
const form = $("#contactForm");
const status = $("#formStatus");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const btn = form.querySelector("button[type='submit']");
    const formData = new FormData(form);

    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!name || !email || !message) {
      if (status) status.textContent = "Please fill out all fields.";
      return;
    }

    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
    );
    const mailto = `mailto:bhanuryl666@gmail.com?subject=${subject}&body=${body}`;

    if (btn) btn.classList.add("is-loading");
    if (status) status.textContent = "Opening your email app...";

    window.location.href = mailto;

    window.setTimeout(() => {
      if (btn) btn.classList.remove("is-loading");
      if (status) {
        status.textContent = "Email draft opened. Please press Send in your mail app.";
      }
      form.reset();
    }, 800);
  });
}
