/**
 * Toolora — Shared Utilities & UI Interactions
 * Handles header shadow, mobile navigation, tabs, dropzones, toasts, clipboard, and footer year.
 */
(function () {
  // Determine root relative path prefix for pages inside /tools/
  const isToolPage = window.location.pathname.includes("/tools/");
  window.TOOLORA_BASE = isToolPage ? "../" : "";

  /**
   * Display a subtle toast notification
   * @param {string} message
   * @param {"info"|"success"|"error"|"warning"} type
   */
  window.showToast = function (message, type = "info") {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("toast-out");
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  };

  /**
   * Copy text to clipboard with fallback for restricted contexts
   */
  window.copyText = async function (text, label = "Copied to clipboard!") {
    if (!text && text !== "0") {
      window.showToast("Nothing to copy yet.", "warning");
      return false;
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      window.showToast(label, "success");
      return true;
    } catch (_) {
      window.showToast("Could not copy automatically. Please select and copy manually.", "error");
      return false;
    }
  };

  /**
   * Download a Blob or data URL safely
   */
  window.downloadBlob = function (blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };

  window.downloadDataUrl = function (dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  /**
   * Format byte sizes cleanly
   */
  window.formatBytes = function (bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 2)} ${sizes[i]}`;
  };

  /**
   * Escape HTML special characters for safe DOM rendering
   */
  window.escapeHtml = function (str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  /**
   * Bind drag-and-drop & file selection on a dropzone element
   */
  window.initDropzone = function (dropzoneEl, inputEl, onFiles) {
    if (!dropzoneEl || !inputEl) return;

    inputEl.addEventListener("change", () => {
      if (inputEl.files && inputEl.files.length > 0) {
        onFiles(Array.from(inputEl.files));
        inputEl.value = "";
      }
    });

    ["dragenter", "dragover"].forEach((evt) => {
      dropzoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzoneEl.classList.add("dragover");
      });
    });

    ["dragleave", "drop"].forEach((evt) => {
      dropzoneEl.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzoneEl.classList.remove("dragover");
      });
    });

    dropzoneEl.addEventListener("drop", (e) => {
      const files = e.dataTransfer ? Array.from(e.dataTransfer.files) : [];
      if (files.length > 0) onFiles(files);
    });
  };

  /**
   * Initialize tabbed interfaces inside tool pages
   */
  window.initTabs = function (container = document) {
    const tabGroups = container.querySelectorAll("[data-tabs]");
    tabGroups.forEach((group) => {
      const tabs = group.querySelectorAll(".tool-tab");
      const scope = group.closest(".tool-workspace") || group.parentElement;
      tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          const target = tab.getAttribute("data-tab");
          tabs.forEach((t) => {
            t.classList.toggle("active", t === tab);
            t.setAttribute("aria-selected", String(t === tab));
          });
          scope.querySelectorAll(".tab-panel").forEach((panel) => {
            panel.classList.toggle("active", panel.getAttribute("data-panel") === target);
          });
        });
      });
    });
  };

  /**
   * Format currency safely (default USD, customizable)
   */
  window.formatCurrency = function (amount, symbol = "$") {
    if (!Number.isFinite(amount)) return `${symbol}0.00`;
    return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  function initSiteUI() {
    // Dynamic copyright year
    document.querySelectorAll(".current-year").forEach((el) => {
      el.textContent = new Date().getFullYear();
    });

    // Sticky header scroll elevation
    const header = document.getElementById("siteHeader");
    if (header) {
      const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // Mobile hamburger drawer toggle (guarded against duplicate binding)
    const menuBtn = document.getElementById("mobileMenuBtn");
    const mobileNav = document.getElementById("mobileNav");
    if (menuBtn && mobileNav && !menuBtn.dataset.bound) {
      menuBtn.dataset.bound = "true";

      const setOpen = (open) => {
        const isOpen = Boolean(open);
        const scrollbarW = isOpen ? Math.max(0, window.innerWidth - document.documentElement.clientWidth) : 0;
        mobileNav.classList.toggle("open", isOpen);
        mobileNav.setAttribute("aria-hidden", String(!isOpen));
        menuBtn.setAttribute("aria-expanded", String(isOpen));
        menuBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        document.body.style.overflow = isOpen ? "hidden" : "";
        document.documentElement.style.overflow = isOpen ? "hidden" : "";
        document.body.style.paddingRight = scrollbarW > 0 ? `${scrollbarW}px` : "";
        if (isOpen) mobileNav.scrollTop = 0;
      };

      // Initialize ARIA state consistently
      setOpen(false);

      menuBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        setOpen(!mobileNav.classList.contains("open"));
      });

      mobileNav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => setOpen(false));
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && mobileNav.classList.contains("open")) {
          setOpen(false);
          menuBtn.focus();
        }
      });

      // Automatically close drawer and unlock scroll when resizing to desktop width
      window.addEventListener("resize", () => {
        if (window.innerWidth > 1180 && mobileNav.classList.contains("open")) {
          setOpen(false);
        }
      });

      // Reset drawer state when navigating back via bfcache
      window.addEventListener("pageshow", () => {
        if (mobileNav.classList.contains("open")) setOpen(false);
      });
    }

    // Initialize tabs automatically
    window.initTabs(document);

    // Highlight current page in navigation
    const path = window.location.pathname;
    document.querySelectorAll(".primary-nav a, .mobile-nav-links a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.includes("#")) return;
      const cleanHref = href.replace(/^\.\.\//, "").replace(/^\.\//, "");
      if (cleanHref === "index.html" && (path.endsWith("/") || path.endsWith("/index.html"))) {
        link.classList.add("active");
      } else if (cleanHref !== "index.html" && path.endsWith(cleanHref)) {
        link.classList.add("active");
      }
    });

    // Contact form validation & honest static-site guidance
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const name = contactForm.querySelector("#contactName")?.value.trim();
        const email = contactForm.querySelector("#contactEmail")?.value.trim();
        const subject = contactForm.querySelector("#contactSubject")?.value.trim();
        const message = contactForm.querySelector("#contactMessage")?.value.trim();
        const statusEl = document.getElementById("contactFormStatus");

        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "");
        if (!name || !emailOk || !subject || !message || message.length < 10) {
          if (statusEl) {
            statusEl.className = "alert alert-error";
            statusEl.innerHTML = "<strong>Please check your details:</strong> Enter your name, a valid email address, a subject, and a message of at least 10 characters.";
          }
          window.showToast("Please complete all required fields.", "error");
          return;
        }

        // Honest static-site behavior: prepare a mailto link and explain form service setup
        const recipient = contactForm.getAttribute("data-recipient") || "vasant@toolmitrain.in";
        const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
        const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        if (statusEl) {
          statusEl.className = "alert alert-info";
          statusEl.innerHTML =
            `<strong>Message validated!</strong> Because this website runs purely in your browser with no backend server configured, it cannot transmit emails automatically. ` +
            `<a href="${mailto}" style="color:var(--accent-primary);font-weight:600;text-decoration:underline;">Click here to open this draft in your email app</a> ` +
            `or copy the message directly to <code>${window.escapeHtml(recipient)}</code>.`;
        }
        window.showToast("Draft ready! Open your email client to send.", "success");
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSiteUI);
  } else {
    initSiteUI();
  }
})();
