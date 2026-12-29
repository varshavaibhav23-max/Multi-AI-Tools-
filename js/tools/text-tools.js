/**
 * Toolora — Text Tools Module (Tools 1–5)
 * 1. Word Counter
 * 2. Case Converter
 * 3. Duplicate Line Remover
 * 4. Text Reverser
 * 5. URL Slug Generator
 */
document.addEventListener("DOMContentLoaded", function () {
  const toolId = document.body.getAttribute("data-tool");

  /* =========================================================
     1. Word Counter
     ========================================================= */
  if (toolId === "word-counter") {
    const input = document.getElementById("wcInput");
    const wordsEl = document.getElementById("wcWords");
    const charsEl = document.getElementById("wcChars");
    const charsNoSpaceEl = document.getElementById("wcCharsNoSpace");
    const sentencesEl = document.getElementById("wcSentences");
    const paragraphsEl = document.getElementById("wcParagraphs");
    const readTimeEl = document.getElementById("wcReadTime");
    const speakTimeEl = document.getElementById("wcSpeakTime");
    const keywordsEl = document.getElementById("wcKeywords");

    const stopWords = new Set(["the", "and", "for", "that", "this", "with", "are", "from", "was", "were", "have", "has", "had", "not", "but", "you", "your", "can", "will", "all", "our", "out", "into", "about", "they", "their", "them", "been", "more", "when", "what", "which", "who", "also", "just", "than", "then", "there"]);

    function analyze() {
      const text = input.value;
      const trimmed = text.trim();
      const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
      const wordCount = words.length;
      const chars = text.length;
      const charsNoSpace = text.replace(/\s/g, "").length;
      const sentences = trimmed ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length : 0;
      const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length : 0;

      const readMin = wordCount / 225;
      const speakMin = wordCount / 130;
      const fmtTime = (mins) => {
        if (wordCount === 0) return "0s";
        const totalSec = Math.max(1, Math.round(mins * 60));
        if (totalSec < 60) return `${totalSec}s`;
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return s ? `${m}m ${s}s` : `${m}m`;
      };

      wordsEl.textContent = wordCount.toLocaleString();
      charsEl.textContent = chars.toLocaleString();
      charsNoSpaceEl.textContent = charsNoSpace.toLocaleString();
      sentencesEl.textContent = sentences.toLocaleString();
      paragraphsEl.textContent = paragraphs.toLocaleString();
      readTimeEl.textContent = fmtTime(readMin);
      speakTimeEl.textContent = fmtTime(speakMin);

      // Top keyword density
      if (keywordsEl) {
        const freq = {};
        words.forEach((w) => {
          const clean = w.toLowerCase().replace(/[^a-z0-9'-]/g, "");
          if (clean.length >= 3 && !stopWords.has(clean)) {
            freq[clean] = (freq[clean] || 0) + 1;
          }
        });
        const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 8);
        if (top.length === 0) {
          keywordsEl.innerHTML = '<span class="form-hint">Type or paste at least a sentence to see top keywords.</span>';
        } else {
          keywordsEl.innerHTML = top
            .map(([word, count]) => `<span class="freq-chip">${window.escapeHtml(word)} <strong>${count}</strong></span>`)
            .join("");
        }
      }
    }

    input.addEventListener("input", analyze);
    document.getElementById("wcCopyBtn")?.addEventListener("click", () => window.copyText(input.value, "Text copied!"));
    document.getElementById("wcClearBtn")?.addEventListener("click", () => { input.value = ""; analyze(); input.focus(); });
    document.getElementById("wcSampleBtn")?.addEventListener("click", () => {
      input.value = "Modern web tools help writers, developers, and designers save hours every week. When processing runs locally inside your browser, your text stays completely private.\n\nUse this word counter to check essay lengths, meta descriptions, social posts, and blog drafts in real time. Accurate metrics make editing faster and clearer.";
      analyze();
    });
    analyze();
  }

  /* =========================================================
     2. Case Converter
     ========================================================= */
  if (toolId === "case-converter") {
    const input = document.getElementById("ccInput");
    const stats = document.getElementById("ccStats");

    const smallWords = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "if", "in", "nor", "of", "on", "or", "so", "the", "to", "up", "yet"]);

    function toSentenceCase(str) {
      return str.toLowerCase().replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, (m) => m.toUpperCase());
    }

    function toTitleCase(str) {
      const tokens = str.toLowerCase().split(/(\s+)/);
      let firstWordIdx = -1;
      let lastWordIdx = -1;
      tokens.forEach((tok, idx) => {
        if (!/^\s*$/.test(tok)) {
          if (firstWordIdx === -1) firstWordIdx = idx;
          lastWordIdx = idx;
        }
      });
      return tokens.map((tok, idx) => {
        if (/^\s*$/.test(tok)) return tok;
        if (idx !== firstWordIdx && idx !== lastWordIdx && smallWords.has(tok)) return tok;
        return tok.charAt(0).toUpperCase() + tok.slice(1);
      }).join("");
    }

    function splitWords(str) {
      return str.trim().replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-]+/g, " ").split(/\s+/).filter(Boolean);
    }

    function updateStats() {
      const val = input.value;
      const w = val.trim() ? val.trim().split(/\s+/).length : 0;
      if (stats) stats.textContent = `${w.toLocaleString()} words • ${val.length.toLocaleString()} characters`;
    }

    const transforms = {
      upper: (s) => s.toUpperCase(),
      lower: (s) => s.toLowerCase(),
      sentence: toSentenceCase,
      title: toTitleCase,
      capitalize: (s) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase()),
      alternating: (s) => Array.from(s).map((c, i) => (i % 2 === 0 ? c.toLowerCase() : c.toUpperCase())).join(""),
      inverse: (s) => Array.from(s).map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join(""),
      camel: (s) => splitWords(s).map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(""),
      snake: (s) => splitWords(s).map((w) => w.toLowerCase()).join("_"),
      kebab: (s) => splitWords(s).map((w) => w.toLowerCase()).join("-")
    };

    document.querySelectorAll("[data-case]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!input.value.trim()) {
          window.showToast("Enter some text first.", "warning");
          return;
        }
        const fn = transforms[btn.getAttribute("data-case")];
        if (fn) {
          input.value = fn(input.value);
          updateStats();
          window.showToast(`Converted to ${btn.textContent.trim()}.`, "success");
        }
      });
    });

    input.addEventListener("input", updateStats);
    document.getElementById("ccCopyBtn")?.addEventListener("click", () => window.copyText(input.value, "Converted text copied!"));
    document.getElementById("ccDownloadBtn")?.addEventListener("click", () => {
      if (!input.value) return window.showToast("Nothing to download.", "warning");
      window.downloadBlob(new Blob([input.value], { type: "text/plain;charset=utf-8" }), "converted-text.txt");
    });
    document.getElementById("ccClearBtn")?.addEventListener("click", () => { input.value = ""; updateStats(); });
    updateStats();
  }

  /* =========================================================
     3. Duplicate Line Remover
     ========================================================= */
  if (toolId === "duplicate-line-remover") {
    const input = document.getElementById("dlrInput");
    const output = document.getElementById("dlrOutput");
    const caseSensitive = document.getElementById("dlrCaseSensitive");
    const trimLines = document.getElementById("dlrTrimLines");
    const removeEmpty = document.getElementById("dlrRemoveEmpty");
    const sortMode = document.getElementById("dlrSortMode");
    const origEl = document.getElementById("dlrOrigCount");
    const uniqueEl = document.getElementById("dlrUniqueCount");
    const removedEl = document.getElementById("dlrRemovedCount");

    function processLines() {
      const rawLines = input.value ? input.value.replace(/\r\n/g, "\n").split("\n") : [];
      const seen = new Set();
      let result = [];

      for (let line of rawLines) {
        const processed = trimLines.checked ? line.trim() : line;
        if (removeEmpty.checked && processed.trim() === "") continue;
        const key = caseSensitive.checked ? processed : processed.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          result.push(processed);
        }
      }

      if (sortMode.value === "asc") {
        result.sort((a, b) => a.localeCompare(b));
      } else if (sortMode.value === "desc") {
        result.sort((a, b) => b.localeCompare(a));
      }

      output.value = result.join("\n");
      origEl.textContent = rawLines.length.toLocaleString();
      uniqueEl.textContent = result.length.toLocaleString();
      removedEl.textContent = Math.max(0, rawLines.length - result.length).toLocaleString();
    }

    document.getElementById("dlrProcessBtn")?.addEventListener("click", () => {
      if (!input.value.trim()) {
        window.showToast("Please paste some lines first.", "warning");
        return;
      }
      processLines();
      window.showToast("Duplicate lines removed!", "success");
    });
    document.getElementById("dlrCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Unique lines copied!"));
    document.getElementById("dlrDownloadBtn")?.addEventListener("click", () => {
      if (!output.value) return window.showToast("Nothing to download.", "warning");
      window.downloadBlob(new Blob([output.value], { type: "text/plain;charset=utf-8" }), "unique-lines.txt");
    });
    document.getElementById("dlrClearBtn")?.addEventListener("click", () => { input.value = ""; output.value = ""; processLines(); });
    document.getElementById("dlrSampleBtn")?.addEventListener("click", () => {
      input.value = "apple@domain.com\nbanana@domain.com\nApple@domain.com\norange@domain.com\n\nbanana@domain.com\ngrape@domain.com\n  orange@domain.com  ";
      processLines();
    });
  }

  /* =========================================================
     4. Text Reverser
     ========================================================= */
  if (toolId === "text-reverser") {
    const input = document.getElementById("trInput");
    const output = document.getElementById("trOutput");
    const mode = document.getElementById("trMode");

    function reverseText() {
      const val = input.value;
      if (!val) { output.value = ""; return; }

      switch (mode.value) {
        case "chars":
          // Unicode-safe character splitting (handles emojis/surrogate pairs)
          output.value = Array.from(val).reverse().join("");
          break;
        case "words":
          output.value = val.split("\n").map((line) => line.split(/(\s+)/).reverse().join("")).join("\n");
          break;
        case "word-chars":
          output.value = val.split(/(\s+)/).map((tok) => (/\s+/.test(tok) ? tok : Array.from(tok).reverse().join(""))).join("");
          break;
        case "sentences":
          output.value = val.split(/(?<=[.!?])\s+/).reverse().join(" ");
          break;
        case "lines":
          output.value = val.split("\n").reverse().join("\n");
          break;
      }
    }

    input.addEventListener("input", reverseText);
    mode.addEventListener("change", reverseText);
    document.getElementById("trReverseBtn")?.addEventListener("click", () => {
      if (!input.value.trim()) {
        window.showToast("Please enter some text first.", "warning");
        return;
      }
      reverseText();
      window.showToast("Text reversed!", "success");
    });
    document.getElementById("trCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Reversed text copied!"));
    document.getElementById("trSwapBtn")?.addEventListener("click", () => {
      const tmp = input.value;
      input.value = output.value;
      output.value = tmp;
    });
    document.getElementById("trClearBtn")?.addEventListener("click", () => { input.value = ""; output.value = ""; });
  }

  /* =========================================================
     5. URL Slug Generator
     ========================================================= */
  if (toolId === "url-slug-generator") {
    const input = document.getElementById("slugInput");
    const output = document.getElementById("slugOutput");
    const previewUrl = document.getElementById("slugPreviewUrl");
    const sepSelect = document.getElementById("slugSeparator");
    const lowerChk = document.getElementById("slugLower");
    const stopChk = document.getElementById("slugRemoveStop");
    const numChk = document.getElementById("slugRemoveNumbers");
    const maxLen = document.getElementById("slugMaxLen");
    const charLen = document.getElementById("slugCharLen");

    const stopWords = new Set(["a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "from", "in", "is", "it", "of", "on", "or", "that", "the", "this", "to", "with"]);

    function generateSlug() {
      let s = input.value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (lowerChk.checked) s = s.toLowerCase();
      s = s.replace(/&/g, " and ");
      if (numChk.checked) s = s.replace(/\d+/g, " ");
      s = s.replace(/[^a-zA-Z0-9\s_-]+/g, " ").trim();

      let parts = s.split(/[\s_-]+/).filter(Boolean);
      if (stopChk.checked) {
        parts = parts.filter((w) => !stopWords.has(w.toLowerCase()));
      }

      const sep = sepSelect.value === "underscore" ? "_" : "-";
      let slug = parts.join(sep);

      const limit = parseInt(maxLen.value, 10);
      if (Number.isFinite(limit) && limit > 0 && slug.length > limit) {
        slug = slug.slice(0, limit).replace(new RegExp(`\\${sep}+$`), "");
      }

      output.value = slug;
      if (previewUrl) previewUrl.textContent = `https://toolmitrain.in/${slug || "your-url-slug"}`;
      if (charLen) charLen.textContent = `${slug.length} characters`;
    }

    [input, sepSelect, lowerChk, stopChk, numChk, maxLen].forEach((el) => {
      if (el) el.addEventListener("input", generateSlug);
      if (el) el.addEventListener("change", generateSlug);
    });
    document.getElementById("slugCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "URL slug copied!"));
    document.getElementById("slugClearBtn")?.addEventListener("click", () => { input.value = ""; generateSlug(); });
    generateSlug();
  }
});
