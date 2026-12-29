/**
 * Toolora — Developer & SEO Tools Module (Tools 16–20)
 * 16. JSON Formatter
 * 17. HTML/CSS/JS Minifier
 * 18. Base64 Encoder/Decoder
 * 19. URL Encoder/Decoder
 * 20. Meta Tag Generator
 */
document.addEventListener("DOMContentLoaded", function () {
  const toolId = document.body.getAttribute("data-tool");

  /* =========================================================
     16. JSON Formatter & Validator
     ========================================================= */
  if (toolId === "json-formatter") {
    const input = document.getElementById("jsonInput");
    const output = document.getElementById("jsonOutput");
    const indentSel = document.getElementById("jsonIndent");
    const statusEl = document.getElementById("jsonStatus");
    const statsEl = document.getElementById("jsonStats");

    function setStatus(valid, msg) {
      statusEl.className = `status-pill ${valid ? "status-valid" : "status-invalid"}`;
      statusEl.textContent = msg;
    }

    function countNodes(obj) {
      if (obj === null || typeof obj !== "object") return 1;
      return 1 + Object.values(obj).reduce((sum, v) => sum + countNodes(v), 0);
    }

    function formatJson(minify = false) {
      const raw = input.value.trim();
      if (!raw) {
        output.value = "";
        statusEl.className = "status-pill";
        statusEl.textContent = "Waiting for input";
        statsEl.textContent = "";
        return false;
      }
      try {
        const parsed = JSON.parse(raw);
        const indent = minify ? 0 : (indentSel.value === "tab" ? "\t" : parseInt(indentSel.value, 10));
        const formatted = JSON.stringify(parsed, null, indent);
        output.value = formatted;
        setStatus(true, "✓ Valid JSON");
        const nodes = countNodes(parsed);
        const type = Array.isArray(parsed) ? `Array (${parsed.length} items)` : typeof parsed === "object" && parsed !== null ? `Object (${Object.keys(parsed).length} keys)` : typeof parsed;
        statsEl.textContent = `${type} • ${nodes} nodes • ${formatted.length.toLocaleString()} chars`;
        return true;
      } catch (err) {
        setStatus(false, "✕ Invalid JSON");
        output.value = `Syntax Error:\n${err.message}`;
        statsEl.textContent = "";
        return false;
      }
    }

    document.getElementById("jsonBeautifyBtn")?.addEventListener("click", () => {
      if (formatJson(false)) window.showToast("JSON formatted!", "success");
      else window.showToast(input.value.trim() ? "Invalid JSON syntax." : "Paste JSON first.", "warning");
    });
    document.getElementById("jsonMinifyBtn")?.addEventListener("click", () => {
      if (formatJson(true)) window.showToast("JSON minified!", "success");
      else window.showToast(input.value.trim() ? "Invalid JSON syntax." : "Paste JSON first.", "warning");
    });
    document.getElementById("jsonValidateBtn")?.addEventListener("click", () => formatJson(false));
    document.getElementById("jsonCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "JSON copied!"));
    document.getElementById("jsonDownloadBtn")?.addEventListener("click", () => {
      if (!output.value) return;
      window.downloadBlob(new Blob([output.value], { type: "application/json;charset=utf-8" }), "formatted.json");
    });
    document.getElementById("jsonClearBtn")?.addEventListener("click", () => { input.value = ""; output.value = ""; statsEl.textContent = ""; statusEl.textContent = "Waiting for input"; statusEl.className = "status-pill"; });
    document.getElementById("jsonSampleBtn")?.addEventListener("click", () => {
      input.value = '{"site":"Toolora","tools":30,"categories":["Text","Image","Calculators","Developer","PDF","Utility"],"privacy":{"localProcessing":true,"uploadsStored":false},"version":1.0}';
      formatJson(false);
    });
    formatJson(false);
  }

  /* =========================================================
     17. HTML / CSS / JS Minifier
     ========================================================= */
  if (toolId === "html-css-js-minifier") {
    const typeSel = document.getElementById("minType");
    const input = document.getElementById("minInput");
    const output = document.getElementById("minOutput");
    const origEl = document.getElementById("minOrigSize");
    const outEl = document.getElementById("minOutSize");
    const savedEl = document.getElementById("minSaved");

    function minifyHtml(code) {
      const preserved = [];
      const token = (i) => `__TOOLORA_PRESERVE_${i}__`;
      let safe = code.replace(/<(pre|code|textarea|script|style)\b[\s\S]*?<\/\1>/gi, (m) => {
        const idx = preserved.push(m) - 1;
        return token(idx);
      });
      safe = safe
        .replace(/<!--(?!\[if)[\s\S]*?-->/g, "")
        .replace(/>\s+</g, "><")
        .replace(/\s{2,}/g, " ")
        .trim();
      return safe.replace(/__TOOLORA_PRESERVE_(\d+)__/g, (_, idx) => preserved[Number(idx)]);
    }

    function minifyCss(code) {
      const preserved = [];
      const save = (m) => `__TOOLORA_CSS_${preserved.push(m) - 1}__`;
      let safe = code
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/(["'])(?:\\.|(?!\1)[\s\S])*\1/g, save)
        .replace(/calc\([^)]*\)/gi, save);
      safe = safe
        .replace(/\s*([{};:,>~])\s*/g, "$1")
        .replace(/;}/g, "}")
        .replace(/\s+/g, " ")
        .trim();
      return safe.replace(/__TOOLORA_CSS_(\d+)__/g, (_, idx) => preserved[Number(idx)]);
    }

    function minifyJs(code) {
      // Tokenizer preserving strings, template literals, regex literals, and ASI newlines
      let out = "";
      let i = 0;
      const n = code.length;
      while (i < n) {
        const ch = code[i];
        const next = code[i + 1];
        // Strings & template literals
        if (ch === '"' || ch === "'" || ch === "`") {
          const quote = ch;
          out += ch;
          i++;
          while (i < n) {
            out += code[i];
            if (code[i] === "\\" && i + 1 < n) {
              out += code[i + 1];
              i += 2;
              continue;
            }
            if (code[i] === quote) { i++; break; }
            i++;
          }
          continue;
        }
        // Single-line comment
        if (ch === "/" && next === "/") {
          while (i < n && code[i] !== "\n") i++;
          continue;
        }
        // Multi-line comment
        if (ch === "/" && next === "*") {
          i += 2;
          while (i < n && !(code[i] === "*" && code[i + 1] === "/")) i++;
          i += 2;
          continue;
        }
        // Regex literal heuristic (when '/' follows operator, delimiter, keyword, or line start)
        if (ch === "/" && next !== "/" && next !== "*") {
          const prevTrim = out.trimEnd();
          const lastChar = prevTrim[prevTrim.length - 1] || "";
          const canStartRegex = !lastChar || "=(,[!&|?:;{}~^+-*/%<>".includes(lastChar) || /\b(return|case|throw|in|of|typeof|void|delete|new|else|do)$/.test(prevTrim);
          if (canStartRegex) {
            let j = i + 1;
            let inClass = false;
            let isRegex = false;
            while (j < n && code[j] !== "\n") {
              if (code[j] === "\\") { j += 2; continue; }
              if (code[j] === "[") inClass = true;
              else if (code[j] === "]") inClass = false;
              else if (code[j] === "/" && !inClass) { isRegex = true; j++; break; }
              j++;
            }
            if (isRegex) {
              while (j < n && /[a-z]/i.test(code[j])) j++;
              out += code.slice(i, j);
              i = j;
              continue;
            }
          }
        }
        // Preserve newlines to avoid breaking Automatic Semicolon Insertion (ASI)
        if (ch === "\n" || ch === "\r") {
          while (i < n && (code[i] === "\n" || code[i] === "\r" || code[i] === " " || code[i] === "\t")) i++;
          if (out && !out.endsWith("\n")) out += "\n";
          continue;
        }
        // Collapse horizontal whitespace while keeping identifier separation
        if (ch === " " || ch === "\t") {
          while (i < n && (code[i] === " " || code[i] === "\t")) i++;
          const prev = out[out.length - 1] || "";
          const after = code[i] || "";
          const needsSpace =
            (/[A-Za-z0-9_$]/.test(prev) && /[A-Za-z0-9_$]/.test(after)) ||
            (prev === "+" && after === "+") ||
            (prev === "-" && after === "-");
          if (needsSpace) out += " ";
          continue;
        }
        out += ch;
        i++;
      }
      return out.trim();
    }

    function runMinify() {
      const code = input.value;
      if (!code.trim()) {
        output.value = "";
        origEl.textContent = "0 B";
        outEl.textContent = "0 B";
        savedEl.textContent = "0%";
        return false;
      }
      let result = "";
      if (typeSel.value === "html") result = minifyHtml(code);
      else if (typeSel.value === "css") result = minifyCss(code);
      else result = minifyJs(code);

      output.value = result;
      const bIn = new Blob([code]).size;
      const bOut = new Blob([result]).size;
      origEl.textContent = window.formatBytes(bIn);
      outEl.textContent = window.formatBytes(bOut);
      const pct = bIn > 0 ? (((bIn - bOut) / bIn) * 100).toFixed(1) : "0";
      savedEl.textContent = `${pct}%`;
      return true;
    }

    document.getElementById("minRunBtn")?.addEventListener("click", () => {
      if (runMinify()) window.showToast("Code minified!", "success");
      else window.showToast("Paste code to minify first.", "warning");
    });
    document.getElementById("minCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Minified code copied!"));
    document.getElementById("minDownloadBtn")?.addEventListener("click", () => {
      if (!output.value) return;
      const ext = typeSel.value === "html" ? "html" : typeSel.value === "css" ? "css" : "js";
      window.downloadBlob(new Blob([output.value], { type: "text/plain;charset=utf-8" }), `minified.${ext}`);
    });
    document.getElementById("minClearBtn")?.addEventListener("click", () => { input.value = ""; runMinify(); });
    document.getElementById("minSampleBtn")?.addEventListener("click", () => {
      if (typeSel.value === "html") {
        input.value = '<!-- Navigation Header -->\n<header class="site-header">\n  <nav>\n    <a href="/">Home</a>\n    <a href="/tools">All Tools</a>\n  </nav>\n</header>';
      } else if (typeSel.value === "css") {
        input.value = "/* Card styles */\n.card {\n  padding: 24px;\n  margin: 12px auto;\n  border-radius: 12px;\n  background-color: #ffffff;\n}";
      } else {
        input.value = "// Calculate sum of array\nfunction sumNumbers(list) {\n  let total = 0;\n  for (let i = 0; i < list.length; i++) {\n    total += list[i];\n  }\n  return total;\n}";
      }
      runMinify();
    });
  }

  /* =========================================================
     18. Base64 Encoder / Decoder (UTF-8 safe)
     ========================================================= */
  if (toolId === "base64-encoder-decoder") {
    const input = document.getElementById("b64Input");
    const output = document.getElementById("b64Output");
    const urlSafe = document.getElementById("b64UrlSafe");

    function encodeUtf8(str) {
      const bytes = new TextEncoder().encode(str);
      let bin = "";
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      let b64 = btoa(bin);
      if (urlSafe.checked) b64 = b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
      return b64;
    }

    function decodeUtf8(b64) {
      let clean = b64.trim().replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
      while (clean.length % 4) clean += "=";
      const bin = atob(clean);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }

    document.getElementById("b64EncodeBtn")?.addEventListener("click", () => {
      try {
        output.value = encodeUtf8(input.value);
        window.showToast("Encoded to Base64!", "success");
      } catch (e) {
        window.showToast("Failed to encode text: " + e.message, "error");
      }
    });

    document.getElementById("b64DecodeBtn")?.addEventListener("click", () => {
      try {
        output.value = decodeUtf8(input.value);
        window.showToast("Decoded from Base64!", "success");
      } catch (_) {
        window.showToast("Invalid Base64 string. Please check your input.", "error");
      }
    });

    document.getElementById("b64SwapBtn")?.addEventListener("click", () => {
      const tmp = input.value;
      input.value = output.value;
      output.value = tmp;
    });
    document.getElementById("b64CopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Output copied!"));
    document.getElementById("b64ClearBtn")?.addEventListener("click", () => { input.value = ""; output.value = ""; });
  }

  /* =========================================================
     19. URL Encoder / Decoder
     ========================================================= */
  if (toolId === "url-encoder-decoder") {
    const input = document.getElementById("urlInput");
    const output = document.getElementById("urlOutput");
    const modeSel = document.getElementById("urlMode");

    document.getElementById("urlEncodeBtn")?.addEventListener("click", () => {
      try {
        output.value = modeSel.value === "component" ? encodeURIComponent(input.value) : encodeURI(input.value);
        window.showToast("URL encoded!", "success");
      } catch (e) {
        window.showToast("Encoding error: " + e.message, "error");
      }
    });

    document.getElementById("urlDecodeBtn")?.addEventListener("click", () => {
      try {
        const val = input.value.replace(/\+/g, modeSel.value === "component" ? " " : "+");
        output.value = modeSel.value === "component" ? decodeURIComponent(val) : decodeURI(val);
        window.showToast("URL decoded!", "success");
      } catch (_) {
        window.showToast("Invalid URL-encoded string.", "error");
      }
    });

    document.getElementById("urlSwapBtn")?.addEventListener("click", () => {
      const tmp = input.value;
      input.value = output.value;
      output.value = tmp;
    });
    document.getElementById("urlCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Result copied!"));
    document.getElementById("urlClearBtn")?.addEventListener("click", () => { input.value = ""; output.value = ""; });
  }

  /* =========================================================
     20. Meta Tag Generator
     ========================================================= */
  if (toolId === "meta-tag-generator") {
    const fields = {
      title: document.getElementById("mtTitle"),
      desc: document.getElementById("mtDesc"),
      keywords: document.getElementById("mtKeywords"),
      author: document.getElementById("mtAuthor"),
      url: document.getElementById("mtUrl"),
      image: document.getElementById("mtImage"),
      robots: document.getElementById("mtRobots"),
      ogType: document.getElementById("mtOgType"),
      twitter: document.getElementById("mtTwitter")
    };
    const titleCount = document.getElementById("mtTitleCount");
    const descCount = document.getElementById("mtDescCount");
    const output = document.getElementById("mtOutput");
    const serpUrl = document.getElementById("serpUrl");
    const serpTitle = document.getElementById("serpTitle");
    const serpDesc = document.getElementById("serpDesc");

    function esc(s) {
      return window.escapeHtml(s || "");
    }

    function updateMeta() {
      const t = fields.title.value.trim();
      const d = fields.desc.value.trim();
      const kw = fields.keywords.value.trim();
      const auth = fields.author.value.trim();
      const u = fields.url.value.trim();
      const img = fields.image.value.trim();
      const rob = fields.robots.value;
      const ogType = fields.ogType.value;
      const tw = fields.twitter.value.trim();

      titleCount.textContent = `${t.length}/60 chars`;
      descCount.textContent = `${d.length}/160 chars`;

      const lines = [
        `<!-- Primary Meta Tags -->`,
        `<title>${window.escapeHtml(t || "Page Title")}</title>`,
        `<meta name="title" content="${esc(t)}">`,
        `<meta name="description" content="${esc(d)}">`
      ];
      if (kw) lines.push(`<meta name="keywords" content="${esc(kw)}">`);
      if (auth) lines.push(`<meta name="author" content="${esc(auth)}">`);
      lines.push(`<meta name="robots" content="${esc(rob)}">`);
      if (u) lines.push(`<link rel="canonical" href="${esc(u)}">`);

      lines.push("", `<!-- Open Graph / Facebook -->`);
      lines.push(`<meta property="og:type" content="${esc(ogType)}">`);
      if (u) lines.push(`<meta property="og:url" content="${esc(u)}">`);
      lines.push(`<meta property="og:title" content="${esc(t)}">`);
      lines.push(`<meta property="og:description" content="${esc(d)}">`);
      if (img) lines.push(`<meta property="og:image" content="${esc(img)}">`);

      lines.push("", `<!-- Twitter / X -->`);
      lines.push(`<meta name="twitter:card" content="${img ? "summary_large_image" : "summary"}">`);
      if (tw) lines.push(`<meta name="twitter:site" content="${esc(tw)}">`);
      lines.push(`<meta name="twitter:title" content="${esc(t)}">`);
      lines.push(`<meta name="twitter:description" content="${esc(d)}">`);
      if (img) lines.push(`<meta name="twitter:image" content="${esc(img)}">`);

      output.value = lines.join("\n");

      // Update SERP preview
      serpUrl.textContent = u || "https://toolmitrain.in/your-page";
      serpTitle.textContent = t || "Your SEO Page Title Appears Here";
      serpDesc.textContent = d || "Write a clear, helpful description (120–160 characters) explaining what visitors will find on this page.";
    }

    Object.values(fields).forEach((el) => {
      if (el) {
        el.addEventListener("input", updateMeta);
        el.addEventListener("change", updateMeta);
      }
    });
    document.getElementById("mtCopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Meta tags copied!"));
    updateMeta();
  }
});
