/**
 * Toolora — Tool Catalog, Live Search Autocomplete, & Category Filtering
 */
window.TOOLORA_TOOLS = [
  // Text Tools
  { slug: "word-counter", title: "Word Counter", category: "Text Tools", catKey: "text", desc: "Count words, characters, sentences, paragraphs, and reading time.", keywords: "count words characters sentences reading time text length" },
  { slug: "case-converter", title: "Case Converter", category: "Text Tools", catKey: "text", desc: "Convert text between uppercase, lowercase, title, sentence, and camelCase.", keywords: "uppercase lowercase title case sentence case camel snake kebab" },
  { slug: "duplicate-line-remover", title: "Duplicate Line Remover", category: "Text Tools", catKey: "text", desc: "Remove duplicate or empty lines from lists with sorting options.", keywords: "dedupe unique lines filter sort list remove duplicates" },
  { slug: "text-reverser", title: "Text Reverser", category: "Text Tools", catKey: "text", desc: "Reverse characters, word order, or entire lines instantly.", keywords: "reverse backwards flip text mirror characters words" },
  { slug: "url-slug-generator", title: "URL Slug Generator", category: "Text Tools", catKey: "text", desc: "Generate clean, SEO-friendly URL slugs from any title or phrase.", keywords: "seo slug permalink url friendly hyphen kebab" },

  // Image Tools
  { slug: "image-compressor", title: "Image Compressor", category: "Image Tools", catKey: "image", desc: "Compress JPG, PNG, and WebP images locally without losing clarity.", keywords: "compress shrink optimize jpg png webp photo size reduce" },
  { slug: "image-resizer", title: "Image Resizer", category: "Image Tools", catKey: "image", desc: "Resize photos to exact pixel dimensions with aspect ratio lock.", keywords: "resize scale width height dimensions photo image" },
  { slug: "image-format-converter", title: "Image Format Converter", category: "Image Tools", catKey: "image", desc: "Convert images between JPG, PNG, and WebP right in your browser.", keywords: "convert jpg png webp format transform image" },
  { slug: "image-cropper", title: "Image Cropper", category: "Image Tools", catKey: "image", desc: "Crop images interactively with custom boxes and preset aspect ratios.", keywords: "crop trim cut photo aspect ratio 16:9 1:1 4:3" },
  { slug: "image-to-base64", title: "Image to Base64 Converter", category: "Image Tools", catKey: "image", desc: "Encode any image into a Base64 data URI, HTML img tag, or CSS rule.", keywords: "image base64 data uri encode css html inline" },
  { slug: "compress-image-to-kb", title: "Exact KB Image Compressor", category: "Image Tools", catKey: "image", desc: "Compress JPG and WebP photos to exact 20KB, 50KB, or 100KB form limits.", keywords: "compress image 20kb 50kb 100kb exact kb size exam form" },
  { slug: "passport-photo-maker", title: "Passport Size Photo Maker", category: "Image Tools", catKey: "image", desc: "Create 3.5×4.5 cm passport photo sheets (1, 6, 8, or 12 at 300 DPI).", keywords: "passport size photo maker sheet a4 3.5x4.5 visa id" },
  { slug: "signature-resizer", title: "Signature Resizer", category: "Image Tools", catKey: "image", desc: "Resize signatures to 140×60 or custom pixels with clean B&W contrast.", keywords: "signature resizer 140x60 20kb exam form black white" },
  { slug: "image-rotate-watermark", title: "Rotate, Flip & Watermark Image", category: "Image Tools", catKey: "image", desc: "Rotate 90°, flip images, and add customizable text watermarks locally.", keywords: "rotate flip mirror watermark text image photo copyright" },

  // Calculator Tools
  { slug: "percentage-calculator", title: "Percentage Calculator", category: "Calculator Tools", catKey: "calc", desc: "Calculate percentages, percentage change, increase, and discount values.", keywords: "percent percentage change discount increase decrease ratio" },
  { slug: "bmi-calculator", title: "BMI Calculator", category: "Calculator Tools", catKey: "calc", desc: "Calculate Body Mass Index with metric or imperial units and health ranges.", keywords: "bmi body mass index weight height health category" },
  { slug: "age-calculator", title: "Age Calculator", category: "Calculator Tools", catKey: "calc", desc: "Find exact age in years, months, days, and next birthday countdown.", keywords: "age birthday dob years months days calculator" },
  { slug: "emi-calculator", title: "EMI Calculator", category: "Calculator Tools", catKey: "calc", desc: "Calculate monthly loan EMI, total interest, and repayment breakdown.", keywords: "emi loan mortgage interest monthly payment amortization" },
  { slug: "compound-interest-calculator", title: "Compound Interest Calculator", category: "Calculator Tools", catKey: "calc", desc: "Project investment growth, compounding frequency, and earned interest.", keywords: "compound interest investment savings growth return calculator" },

  // Developer & SEO Tools
  { slug: "json-formatter", title: "JSON Formatter", category: "Developer Tools", catKey: "dev", desc: "Format, validate, beautify, and minify JSON with clear error locations.", keywords: "json format validate beautify minify lint pretty print" },
  { slug: "html-css-js-minifier", title: "HTML/CSS/JS Minifier", category: "Developer Tools", catKey: "dev", desc: "Minify HTML, CSS, and JavaScript code to reduce file size.", keywords: "minify html css js javascript compress code optimize" },
  { slug: "base64-encoder-decoder", title: "Base64 Encoder/Decoder", category: "Developer Tools", catKey: "dev", desc: "Safely encode or decode UTF-8 text to and from Base64 strings.", keywords: "base64 encode decode utf8 text binary converter" },
  { slug: "url-encoder-decoder", title: "URL Encoder/Decoder", category: "Developer Tools", catKey: "dev", desc: "Encode or decode URL query components and full web addresses.", keywords: "url encode decode percent escape uri query string" },
  { slug: "meta-tag-generator", title: "Meta Tag Generator", category: "Developer Tools", catKey: "dev", desc: "Build SEO, Open Graph, and Twitter Card meta tags with live preview.", keywords: "meta tags seo open graph twitter card serp preview" },

  // PDF Tools
  { slug: "pdf-merger", title: "PDF Merger", category: "PDF Tools", catKey: "pdf", desc: "Combine multiple PDF documents into a single file in custom order.", keywords: "merge combine join pdf files document" },
  { slug: "pdf-splitter", title: "PDF Splitter", category: "PDF Tools", catKey: "pdf", desc: "Extract selected page ranges from any PDF into a new document.", keywords: "split extract pages pdf range separate" },
  { slug: "pdf-to-image", title: "PDF to Image Converter", category: "PDF Tools", catKey: "pdf", desc: "Render PDF pages as crisp PNG or JPG images and download individually or as ZIP.", keywords: "pdf to image png jpg render export pages zip" },
  { slug: "image-to-pdf", title: "Image to PDF Converter", category: "PDF Tools", catKey: "pdf", desc: "Turn multiple JPG, PNG, or WebP images into a custom-sized PDF file.", keywords: "image to pdf jpg png photos document creator" },
  { slug: "pdf-page-numbering", title: "PDF Page Numbering Tool", category: "PDF Tools", catKey: "pdf", desc: "Add customizable page numbers, positions, and formats to PDF files.", keywords: "pdf page numbers numbering footer header stamp" },

  // Utility Tools
  { slug: "qr-code-generator", title: "QR Code Generator", category: "Utility Tools", catKey: "util", desc: "Generate scannable QR codes for URLs, text, Wi-Fi, email, and vCard contacts.", keywords: "qr code generator url wifi vcard contact png svg" },
  { slug: "password-generator", title: "Password Generator", category: "Utility Tools", catKey: "util", desc: "Create cryptographically secure random passwords with strength metering.", keywords: "password generator random secure crypto strong passphrase" },
  { slug: "stopwatch-timer", title: "Stopwatch and Timer", category: "Utility Tools", catKey: "util", desc: "Track elapsed time with lap recording or run a countdown timer with alarm.", keywords: "stopwatch timer countdown laps alarm clock chrono" },
  { slug: "unit-converter", title: "Unit Converter", category: "Utility Tools", catKey: "util", desc: "Convert length, weight, temperature, volume, area, speed, and data units.", keywords: "unit converter length weight temp volume area speed data" },
  { slug: "color-picker", title: "Color Picker", category: "Utility Tools", catKey: "util", desc: "Pick colors, copy HEX/RGB/HSL values, check contrast, and build palettes.", keywords: "color picker hex rgb hsl palette contrast swatch" }
];

(function () {
  function getCategoryIcon(catKey) {
    const icons = {
      text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>',
      image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
      calc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="10" y2="11"/><line x1="14" y1="11" x2="16" y2="11"/><line x1="8" y1="15" x2="10" y2="15"/><line x1="14" y1="15" x2="16" y2="15"/><line x1="8" y1="19" x2="16" y2="19"/></svg>',
      dev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
      pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h6"/><path d="M9 11h6"/></svg>',
      util: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>'
    };
    return icons[catKey] || icons.util;
  }

  function filterTools(query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return [];
    return window.TOOLORA_TOOLS.filter((tool) => {
      const hay = `${tool.title} ${tool.category} ${tool.desc} ${tool.keywords}`.toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });
  }

  function setupAutocomplete(inputEl, dropdownEl) {
    if (!inputEl || !dropdownEl) return;
    let activeIdx = -1;

    function getBase() {
      return window.location.pathname.includes("/tools/") ? "../" : "";
    }

    function render(query) {
      const q = query.trim();
      if (!q) {
        dropdownEl.classList.remove("open");
        dropdownEl.innerHTML = "";
        activeIdx = -1;
        return;
      }
      const matches = filterTools(q).slice(0, 8);
      if (matches.length === 0) {
        dropdownEl.innerHTML = `<div class="search-empty">No tools found for "${window.escapeHtml(q)}"</div>`;
      } else {
        const base = getBase();
        dropdownEl.innerHTML = matches.map((t, i) => `
          <a href="${base}tools/${t.slug}.html" class="search-result-item" role="option" data-index="${i}">
            <span class="search-result-icon cat-${t.catKey}">${getCategoryIcon(t.catKey)}</span>
            <span class="search-result-info">
              <span class="search-result-title">${window.escapeHtml(t.title)}</span>
              <span class="search-result-cat">${window.escapeHtml(t.category)}</span>
            </span>
          </a>
        `).join("");
      }
      dropdownEl.classList.add("open");
      activeIdx = -1;
    }

    inputEl.addEventListener("input", () => render(inputEl.value));
    inputEl.addEventListener("focus", () => { if (inputEl.value.trim()) render(inputEl.value); });

    inputEl.addEventListener("keydown", (e) => {
      const items = dropdownEl.querySelectorAll(".search-result-item");
      if (!dropdownEl.classList.contains("open") || items.length === 0) {
        if (e.key === "Enter" && inputEl.value.trim()) {
          const first = filterTools(inputEl.value)[0];
          if (first) window.location.href = `${getBase()}tools/${first.slug}.html`;
        }
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIdx = (activeIdx + 1) % items.length;
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIdx = (activeIdx - 1 + items.length) % items.length;
      } else if (e.key === "Enter") {
        e.preventDefault();
        const target = items[activeIdx >= 0 ? activeIdx : 0];
        if (target) target.click();
        return;
      } else if (e.key === "Escape") {
        dropdownEl.classList.remove("open");
        return;
      } else {
        return;
      }
      items.forEach((el, i) => el.classList.toggle("highlighted", i === activeIdx));
      items[activeIdx].scrollIntoView({ block: "nearest" });
    });

    document.addEventListener("click", (e) => {
      if (!dropdownEl.contains(e.target) && e.target !== inputEl) {
        dropdownEl.classList.remove("open");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    // Setup autocomplete on header, hero, and mobile searches
    setupAutocomplete(document.getElementById("headerSearchInput"), document.getElementById("headerSearchDropdown"));
    setupAutocomplete(document.getElementById("heroSearchInput"), document.getElementById("heroSearchDropdown"));
    setupAutocomplete(document.getElementById("mobileSearchInput"), document.getElementById("mobileSearchDropdown"));

    // Hero search button click
    const heroSearchBtn = document.getElementById("heroSearchBtn");
    const heroSearchInput = document.getElementById("heroSearchInput");
    if (heroSearchBtn && heroSearchInput) {
      heroSearchBtn.addEventListener("click", () => {
        const q = heroSearchInput.value.trim();
        if (!q) {
          document.getElementById("all-tools")?.scrollIntoView({ behavior: "smooth" });
          return;
        }
        const first = filterTools(q)[0];
        if (first) {
          const base = window.location.pathname.includes("/tools/") ? "../" : "";
          window.location.href = `${base}tools/${first.slug}.html`;
        } else {
          window.showToast(`No tool found for "${q}". Try another keyword.`, "warning");
        }
      });
    }

    // Homepage All Tools category & keyword filtering
    const filterGrid = document.getElementById("allToolsGrid");
    const filterInput = document.getElementById("catalogSearchInput");
    const pills = document.querySelectorAll(".filter-pill[data-filter]");

    if (filterGrid && (filterInput || pills.length > 0)) {
      let currentCat = "all";
      const cards = Array.from(filterGrid.querySelectorAll(".tool-card"));
      const noResults = document.getElementById("noFilterResults");

      function applyFilter() {
        const q = (filterInput ? filterInput.value : "").trim().toLowerCase();
        let visibleCount = 0;

        cards.forEach((card) => {
          const cat = card.getAttribute("data-category") || "";
          const text = (card.getAttribute("data-search") || card.textContent || "").toLowerCase();
          const matchCat = currentCat === "all" || cat === currentCat;
          const matchQ = !q || q.split(/\s+/).every((part) => text.includes(part));
          const show = matchCat && matchQ;
          card.style.display = show ? "" : "none";
          if (show) visibleCount++;
        });

        if (noResults) noResults.style.display = visibleCount === 0 ? "block" : "none";
      }

      pills.forEach((pill) => {
        pill.addEventListener("click", () => {
          pills.forEach((p) => p.classList.toggle("active", p === pill));
          currentCat = pill.getAttribute("data-filter") || "all";
          applyFilter();
        });
      });

      if (filterInput) {
        filterInput.addEventListener("input", applyFilter);
      }
    }
  });
})();
