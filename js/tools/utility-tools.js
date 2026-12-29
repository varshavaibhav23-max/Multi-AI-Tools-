/**
 * Toolora — Utility Tools Module (Tools 26–30)
 * 26. QR Code Generator (uses local qrcode-generator library)
 * 27. Password Generator (uses crypto.getRandomValues)
 * 28. Stopwatch and Timer (with lap tracking & Web Audio alarm)
 * 29. Unit Converter (7 categories)
 * 30. Color Picker (HEX, RGB, HSL, WCAG contrast, shades & tints)
 */
document.addEventListener("DOMContentLoaded", function () {
  const toolId = document.body.getAttribute("data-tool");

  /* =========================================================
     26. QR Code Generator
     ========================================================= */
  if (toolId === "qr-code-generator") {
    const typeSel = document.getElementById("qrType");
    const panels = document.querySelectorAll("[data-qr-panel]");
    const sizeRange = document.getElementById("qrSize");
    const sizeVal = document.getElementById("qrSizeVal");
    const fgInput = document.getElementById("qrFg");
    const bgInput = document.getElementById("qrBg");
    const ecSel = document.getElementById("qrEc");
    const canvas = document.getElementById("qrCanvas");
    const statusEl = document.getElementById("qrStatus");

    let currentSvg = "";

    function showPanel() {
      const val = typeSel.value;
      panels.forEach((p) => { p.style.display = p.getAttribute("data-qr-panel") === val ? "" : "none"; });
    }

    function buildPayload() {
      const t = typeSel.value;
      if (t === "url") return document.getElementById("qrUrl").value.trim() || "https://toolmitrain.in";
      if (t === "text") return document.getElementById("qrText").value;
      if (t === "email") {
        const to = document.getElementById("qrEmailTo").value.trim();
        const sub = document.getElementById("qrEmailSub").value.trim();
        return `mailto:${to}${sub ? `?subject=${encodeURIComponent(sub)}` : ""}`;
      }
      if (t === "wifi") {
        const escWifi = (s) => s.replace(/([\\;,:"])/g, "\\$1");
        const ssid = escWifi(document.getElementById("qrWifiSsid").value);
        const pass = escWifi(document.getElementById("qrWifiPass").value);
        const enc = document.getElementById("qrWifiEnc").value;
        return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
      }
      if (t === "vcard") {
        const name = document.getElementById("qrVcName").value.trim();
        const phone = document.getElementById("qrVcPhone").value.trim();
        const email = document.getElementById("qrVcEmail").value.trim();
        const org = document.getElementById("qrVcOrg").value.trim();
        return `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nORG:${org}\nTEL:${phone}\nEMAIL:${email}\nEND:VCARD`;
      }
      return "";
    }

    function generateQr() {
      if (!window.qrcode) {
        statusEl.textContent = "QR library failed to load.";
        return;
      }
      const data = buildPayload();
      if (!data.trim()) {
        statusEl.textContent = "Enter content to generate a QR code.";
        return;
      }
      const px = parseInt(sizeRange.value, 10) || 280;
      sizeVal.textContent = `${px}px`;
      const fg = fgInput.value || "#0f172a";
      const bg = bgInput.value || "#ffffff";
      const ec = ecSel.value || "M";

      try {
        // Ensure UTF-8 encoding for non-ASCII characters (emojis, Hindi, accents, etc.)
        if (typeof window.qrcode.stringToBytes === "function") {
          window.qrcode.stringToBytes = (str) => Array.from(new TextEncoder().encode(str));
        }
        const qr = window.qrcode(0, ec);
        qr.addData(data, "Byte");
        qr.make();
        const count = qr.getModuleCount();
        const marginModules = 2;
        const totalModules = count + marginModules * 2;
        const cell = px / totalModules;

        canvas.width = px;
        canvas.height = px;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, px, px);
        ctx.fillStyle = fg;

        let svgRects = "";
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              ctx.fillRect(Math.floor((c + marginModules) * cell), Math.floor((r + marginModules) * cell), Math.ceil(cell), Math.ceil(cell));
              svgRects += `<rect x="${c + marginModules}" y="${r + marginModules}" width="1" height="1" fill="${fg}"/>`;
            }
          }
        }
        currentSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalModules} ${totalModules}" width="${px}" height="${px}" shape-rendering="crispEdges"><rect width="${totalModules}" height="${totalModules}" fill="${bg}"/>${svgRects}</svg>`;
        statusEl.textContent = `QR code ready (${count}×${count} modules, EC level ${ec}).`;
      } catch (err) {
        statusEl.textContent = "Data is too long for a QR code. Please shorten the input.";
      }
    }

    typeSel.addEventListener("change", () => { showPanel(); generateQr(); });
    sizeRange.addEventListener("input", generateQr);
    [fgInput, bgInput, ecSel].forEach((el) => el.addEventListener("input", generateQr));
    document.querySelectorAll(".qr-field").forEach((el) => el.addEventListener("input", generateQr));
    document.getElementById("qrGenerateBtn")?.addEventListener("click", () => { generateQr(); window.showToast("QR code updated!", "success"); });

    document.getElementById("qrDownloadPng")?.addEventListener("click", () => {
      window.downloadDataUrl(canvas.toDataURL("image/png"), "toolora-qrcode.png");
      window.showToast("PNG downloaded!", "success");
    });
    document.getElementById("qrDownloadSvg")?.addEventListener("click", () => {
      if (!currentSvg) return;
      window.downloadBlob(new Blob([currentSvg], { type: "image/svg+xml;charset=utf-8" }), "toolora-qrcode.svg");
      window.showToast("SVG downloaded!", "success");
    });

    showPanel();
    generateQr();
  }

  /* =========================================================
     27. Password Generator (crypto.getRandomValues)
     ========================================================= */
  if (toolId === "password-generator") {
    const outInput = document.getElementById("pwOutput");
    const lenRange = document.getElementById("pwLength");
    const lenVal = document.getElementById("pwLengthVal");
    const upperChk = document.getElementById("pwUpper");
    const lowerChk = document.getElementById("pwLower");
    const numChk = document.getElementById("pwNumbers");
    const symChk = document.getElementById("pwSymbols");
    const ambigChk = document.getElementById("pwExcludeAmbig");
    const strengthFill = document.getElementById("pwStrengthFill");
    const strengthLabel = document.getElementById("pwStrengthLabel");
    const historyEl = document.getElementById("pwHistory");

    function cryptoRandInt(max) {
      const arr = new Uint32Array(1);
      const limit = Math.floor(0xffffffff / max) * max;
      let v;
      do {
        crypto.getRandomValues(arr);
        v = arr[0];
      } while (v >= limit);
      return v % max;
    }

    function computeStrength(pw, poolSize) {
      const entropy = pw.length * Math.log2(Math.max(2, poolSize));
      let pct = Math.min(100, Math.round((entropy / 100) * 100));
      let label = "Weak", color = "#ef4444";
      if (entropy >= 80) { label = "Very Strong"; color = "#10b981"; }
      else if (entropy >= 60) { label = "Strong"; color = "#059669"; }
      else if (entropy >= 45) { label = "Fair"; color = "#f59e0b"; }
      strengthFill.style.width = `${pct}%`;
      strengthFill.style.backgroundColor = color;
      strengthLabel.textContent = `${label} (~${Math.round(entropy)} bits entropy)`;
    }

    function generatePassword() {
      let upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      let lower = "abcdefghijklmnopqrstuvwxyz";
      let nums = "0123456789";
      const syms = "!@#$%^&*()-_=+[]{};:,.<>?";

      if (ambigChk.checked) {
        upper = upper.replace(/[IO]/g, "");
        lower = lower.replace(/[lo]/g, "");
        nums = nums.replace(/[01]/g, "");
      }

      const pools = [];
      if (upperChk.checked) pools.push(upper);
      if (lowerChk.checked) pools.push(lower);
      if (numChk.checked) pools.push(nums);
      if (symChk.checked) pools.push(syms);

      if (pools.length === 0) {
        window.showToast("Select at least one character type.", "warning");
        lowerChk.checked = true;
        pools.push(lower);
      }

      const len = parseInt(lenRange.value, 10) || 16;
      lenVal.textContent = len;
      const combined = pools.join("");
      const chars = [];

      // Guarantee at least one character from each selected set
      pools.forEach((pool) => {
        if (chars.length < len) chars.push(pool[cryptoRandInt(pool.length)]);
      });
      while (chars.length < len) {
        chars.push(combined[cryptoRandInt(combined.length)]);
      }

      // Fisher-Yates shuffle using crypto RNG
      for (let i = chars.length - 1; i > 0; i--) {
        const j = cryptoRandInt(i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
      }

      const pw = chars.join("");
      outInput.value = pw;
      computeStrength(pw, combined.length);
      return pw;
    }

    document.getElementById("pwGenBtn")?.addEventListener("click", generatePassword);
    document.getElementById("pwCopyBtn")?.addEventListener("click", () => window.copyText(outInput.value, "Password copied!"));
    lenRange.addEventListener("input", generatePassword);
    [upperChk, lowerChk, numChk, symChk, ambigChk].forEach((el) => el.addEventListener("change", generatePassword));

    document.getElementById("pwBulkBtn")?.addEventListener("click", () => {
      const list = [];
      for (let i = 0; i < 5; i++) list.push(generatePassword());
      historyEl.innerHTML = list.map((p) => `
        <div class="lap-item">
          <span style="word-break:break-all;">${window.escapeHtml(p)}</span>
          <button type="button" class="btn btn-secondary btn-sm">Copy</button>
        </div>
      `).join("");
      historyEl.querySelectorAll("button").forEach((b, idx) => {
        b.addEventListener("click", () => window.copyText(list[idx], "Password copied!"));
      });
      window.showToast("Generated 5 unique passwords!", "success");
    });

    generatePassword();
  }

  /* =========================================================
     28. Stopwatch and Countdown Timer
     ========================================================= */
  if (toolId === "stopwatch-timer") {
    // Stopwatch
    const swDisplay = document.getElementById("swDisplay");
    const swStartBtn = document.getElementById("swStartBtn");
    const swLapBtn = document.getElementById("swLapBtn");
    const swResetBtn = document.getElementById("swResetBtn");
    const swLaps = document.getElementById("swLaps");

    let swRunning = false;
    let swStartTime = 0;
    let swElapsed = 0;
    let swRaf = null;
    let lapCount = 0;

    function fmtSw(ms) {
      const hrs = Math.floor(ms / 3600000);
      const mins = Math.floor((ms % 3600000) / 60000);
      const secs = Math.floor((ms % 60000) / 1000);
      const centis = Math.floor((ms % 1000) / 10);
      return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;
    }

    function tickSw() {
      if (!swRunning) return;
      swDisplay.textContent = fmtSw(swElapsed + (performance.now() - swStartTime));
      swRaf = requestAnimationFrame(tickSw);
    }

    swStartBtn?.addEventListener("click", () => {
      if (!swRunning) {
        swRunning = true;
        swStartTime = performance.now();
        swStartBtn.textContent = "Pause";
        swLapBtn.disabled = false;
        tickSw();
      } else {
        swRunning = false;
        swElapsed += performance.now() - swStartTime;
        cancelAnimationFrame(swRaf);
        swStartBtn.textContent = "Resume";
      }
    });

    swLapBtn?.addEventListener("click", () => {
      if (!swRunning && swElapsed === 0) return;
      lapCount++;
      const total = swRunning ? swElapsed + (performance.now() - swStartTime) : swElapsed;
      const div = document.createElement("div");
      div.className = "lap-item";
      div.innerHTML = `<span>Lap ${lapCount}</span><strong>${fmtSw(total)}</strong>`;
      swLaps.prepend(div);
    });

    swResetBtn?.addEventListener("click", () => {
      swRunning = false;
      swElapsed = 0;
      lapCount = 0;
      cancelAnimationFrame(swRaf);
      swDisplay.textContent = "00:00:00.00";
      swStartBtn.textContent = "Start";
      swLapBtn.disabled = true;
      swLaps.innerHTML = "";
    });

    // Countdown Timer
    const tmH = document.getElementById("tmHours");
    const tmM = document.getElementById("tmMinutes");
    const tmS = document.getElementById("tmSeconds");
    const tmDisplay = document.getElementById("tmDisplay");
    const tmStartBtn = document.getElementById("tmStartBtn");
    const tmResetBtn = document.getElementById("tmResetBtn");

    let tmInterval = null;
    let tmRemaining = 0;
    let tmEndTime = 0;
    let tmRunning = false;

    function playBeep() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = 880;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
        osc.stop(ctx.currentTime + 0.9);
        setTimeout(() => { if (ctx.state !== "closed") ctx.close().catch(() => {}); }, 1100);
      } catch (_) {}
    }

    function fmtTm(sec) {
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function syncInputToDisplay() {
      const total = (parseInt(tmH.value, 10) || 0) * 3600 + (parseInt(tmM.value, 10) || 0) * 60 + (parseInt(tmS.value, 10) || 0);
      tmRemaining = Math.max(0, total);
      tmDisplay.textContent = fmtTm(tmRemaining);
    }

    [tmH, tmM, tmS].forEach((el) => el.addEventListener("input", () => { if (!tmRunning) syncInputToDisplay(); }));

    document.querySelectorAll("[data-preset-sec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        clearInterval(tmInterval);
        tmRunning = false;
        tmStartBtn.textContent = "Start";
        const s = parseInt(btn.getAttribute("data-preset-sec"), 10);
        tmH.value = Math.floor(s / 3600);
        tmM.value = Math.floor((s % 3600) / 60);
        tmS.value = s % 60;
        syncInputToDisplay();
      });
    });

    tmStartBtn?.addEventListener("click", () => {
      if (!tmRunning) {
        if (tmRemaining <= 0) syncInputToDisplay();
        if (tmRemaining <= 0) return window.showToast("Set a duration greater than 0 seconds.", "warning");
        tmRunning = true;
        tmStartBtn.textContent = "Pause";
        tmEndTime = Date.now() + tmRemaining * 1000;
        tmInterval = setInterval(() => {
          tmRemaining = Math.max(0, Math.ceil((tmEndTime - Date.now()) / 1000));
          tmDisplay.textContent = fmtTm(tmRemaining);
          if (tmRemaining <= 0) {
            clearInterval(tmInterval);
            tmRunning = false;
            tmStartBtn.textContent = "Start";
            playBeep();
            window.showToast("Timer finished!", "success");
          }
        }, 250);
      } else {
        clearInterval(tmInterval);
        tmRemaining = Math.max(0, Math.ceil((tmEndTime - Date.now()) / 1000));
        tmRunning = false;
        tmStartBtn.textContent = "Resume";
      }
    });

    tmResetBtn?.addEventListener("click", () => {
      clearInterval(tmInterval);
      tmRunning = false;
      tmStartBtn.textContent = "Start";
      syncInputToDisplay();
    });

    syncInputToDisplay();
  }

  /* =========================================================
     29. Unit Converter
     ========================================================= */
  if (toolId === "unit-converter") {
    const units = {
      length: {
        label: "Length",
        base: "m",
        items: {
          mm: { n: "Millimeter (mm)", f: 0.001 },
          cm: { n: "Centimeter (cm)", f: 0.01 },
          m: { n: "Meter (m)", f: 1 },
          km: { n: "Kilometer (km)", f: 1000 },
          in: { n: "Inch (in)", f: 0.0254 },
          ft: { n: "Foot (ft)", f: 0.3048 },
          yd: { n: "Yard (yd)", f: 0.9144 },
          mi: { n: "Mile (mi)", f: 1609.344 }
        }
      },
      weight: {
        label: "Weight / Mass",
        base: "kg",
        items: {
          mg: { n: "Milligram (mg)", f: 0.000001 },
          g: { n: "Gram (g)", f: 0.001 },
          kg: { n: "Kilogram (kg)", f: 1 },
          t: { n: "Metric Ton (t)", f: 1000 },
          oz: { n: "Ounce (oz)", f: 0.0283495231 },
          lb: { n: "Pound (lb)", f: 0.45359237 }
        }
      },
      temperature: {
        label: "Temperature",
        special: true,
        items: {
          c: { n: "Celsius (°C)" },
          f: { n: "Fahrenheit (°F)" },
          k: { n: "Kelvin (K)" }
        }
      },
      volume: {
        label: "Volume",
        base: "l",
        items: {
          ml: { n: "Milliliter (mL)", f: 0.001 },
          l: { n: "Liter (L)", f: 1 },
          tsp: { n: "Teaspoon (US tsp)", f: 0.00492892 },
          tbsp: { n: "Tablespoon (US tbsp)", f: 0.0147868 },
          cup: { n: "Cup (US cup)", f: 0.236588 },
          gal: { n: "Gallon (US gal)", f: 3.78541178 }
        }
      },
      area: {
        label: "Area",
        base: "sqm",
        items: {
          sqm: { n: "Square Meter (m²)", f: 1 },
          sqkm: { n: "Square Kilometer (km²)", f: 1e6 },
          sqft: { n: "Square Foot (ft²)", f: 0.09290304 },
          acre: { n: "Acre", f: 4046.85642 },
          ha: { n: "Hectare (ha)", f: 10000 }
        }
      },
      speed: {
        label: "Speed",
        base: "ms",
        items: {
          ms: { n: "Meters / sec (m/s)", f: 1 },
          kmh: { n: "Kilometers / hour (km/h)", f: 1 / 3.6 },
          mph: { n: "Miles / hour (mph)", f: 0.44704 },
          knot: { n: "Knot (kn)", f: 0.514444 }
        }
      },
      data: {
        label: "Digital Storage",
        base: "mb",
        items: {
          b: { n: "Byte (B)", f: 1 / 1048576 },
          kb: { n: "Kilobyte (KB)", f: 1 / 1024 },
          mb: { n: "Megabyte (MB)", f: 1 },
          gb: { n: "Gigabyte (GB)", f: 1024 },
          tb: { n: "Terabyte (TB)", f: 1048576 }
        }
      }
    };

    const catSel = document.getElementById("ucCategory");
    const fromSel = document.getElementById("ucFrom");
    const toSel = document.getElementById("ucTo");
    const fromVal = document.getElementById("ucFromVal");
    const toVal = document.getElementById("ucToVal");
    const formulaEl = document.getElementById("ucFormula");

    function populateUnits() {
      const cat = units[catSel.value];
      const opts = Object.entries(cat.items).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("");
      fromSel.innerHTML = opts;
      toSel.innerHTML = opts;
      const keys = Object.keys(cat.items);
      fromSel.value = keys[Math.min(2, keys.length - 1)] || keys[0];
      toSel.value = keys[keys.length - 1];
      if (catSel.value === "temperature") { fromSel.value = "c"; toSel.value = "f"; }
      convert();
    }

    function convert() {
      const cat = units[catSel.value];
      const v = parseFloat(fromVal.value);
      if (!Number.isFinite(v)) { toVal.value = ""; formulaEl.textContent = ""; return; }

      let result;
      if (cat.special && catSel.value === "temperature") {
        let c;
        if (fromSel.value === "c") c = v;
        else if (fromSel.value === "f") c = ((v - 32) * 5) / 9;
        else c = v - 273.15;

        if (toSel.value === "c") result = c;
        else if (toSel.value === "f") result = (c * 9) / 5 + 32;
        else result = c + 273.15;
      } else {
        const baseVal = v * cat.items[fromSel.value].f;
        result = baseVal / cat.items[toSel.value].f;
      }

      const formatted = Math.abs(result) >= 1e9 || (Math.abs(result) > 0 && Math.abs(result) < 1e-6)
        ? result.toExponential(6)
        : Number(result.toFixed(6)).toString();
      toVal.value = formatted;
      formulaEl.textContent = `${v} ${cat.items[fromSel.value].n} = ${formatted} ${cat.items[toSel.value].n}`;
    }

    catSel.addEventListener("change", populateUnits);
    [fromSel, toSel, fromVal].forEach((el) => el.addEventListener("input", convert));
    document.getElementById("ucSwapBtn")?.addEventListener("click", () => {
      const tmp = fromSel.value;
      fromSel.value = toSel.value;
      toSel.value = tmp;
      convert();
    });
    document.getElementById("ucCopyBtn")?.addEventListener("click", () => window.copyText(toVal.value, "Converted value copied!"));
    populateUnits();
  }

  /* =========================================================
     30. Color Picker & Converter
     ========================================================= */
  if (toolId === "color-picker") {
    const picker = document.getElementById("cpNative");
    const hexInput = document.getElementById("cpHexInput");
    const swatch = document.getElementById("cpSwatch");
    const hexOut = document.getElementById("cpHexOut");
    const rgbOut = document.getElementById("cpRgbOut");
    const hslOut = document.getElementById("cpHslOut");
    const contrastWhite = document.getElementById("cpContrastWhite");
    const contrastBlack = document.getElementById("cpContrastBlack");
    const paletteStrip = document.getElementById("cpPalette");

    function hexToRgb(hex) {
      const clean = hex.replace("#", "");
      const num = parseInt(clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean, 16);
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function rgbToHex(r, g, b) {
      return "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
    }

    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0;
      const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
    }

    function luminance({ r, g, b }) {
      const a = [r, g, b].map((v) => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    }

    function contrastRatio(c1, c2) {
      const l1 = luminance(c1), l2 = luminance(c2);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function updateColor(hex) {
      if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex)) return;
      const rgb = hexToRgb(hex);
      const normHex = rgbToHex(rgb.r, rgb.g, rgb.b);
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

      picker.value = normHex;
      hexInput.value = normHex.toUpperCase();
      swatch.style.backgroundColor = normHex;

      hexOut.textContent = normHex.toUpperCase();
      rgbOut.textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      hslOut.textContent = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

      const cw = contrastRatio(rgb, { r: 255, g: 255, b: 255 });
      const cb = contrastRatio(rgb, { r: 15, g: 23, b: 42 });
      contrastWhite.textContent = `${cw.toFixed(2)}:1 ${cw >= 4.5 ? "(AA Pass)" : "(Low)"}`;
      contrastBlack.textContent = `${cb.toFixed(2)}:1 ${cb >= 4.5 ? "(AA Pass)" : "(Low)"}`;

      // Tints & shades strip
      const steps = [-0.65, -0.35, -0.15, 0, 0.2, 0.45, 0.7];
      paletteStrip.innerHTML = steps.map((s) => {
        const mix = s < 0
          ? { r: rgb.r * (1 + s), g: rgb.g * (1 + s), b: rgb.b * (1 + s) }
          : { r: rgb.r + (255 - rgb.r) * s, g: rgb.g + (255 - rgb.g) * s, b: rgb.b + (255 - rgb.b) * s };
        const h = rgbToHex(mix.r, mix.g, mix.b).toUpperCase();
        const textCol = luminance(mix) > 0.42 ? "#0f172a" : "#ffffff";
        return `<button type="button" class="palette-chip" style="background:${h};color:${textCol};" data-hex="${h}" title="Copy ${h}">${h}</button>`;
      }).join("");
      paletteStrip.querySelectorAll(".palette-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          const h = chip.getAttribute("data-hex");
          updateColor(h);
          window.copyText(h, `Copied ${h}!`);
        });
      });
    }

    picker.addEventListener("input", () => updateColor(picker.value));
    hexInput.addEventListener("input", () => {
      let v = hexInput.value.trim();
      if (!v.startsWith("#")) v = "#" + v;
      if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v)) updateColor(v);
    });
    document.getElementById("cpCopyHex")?.addEventListener("click", () => window.copyText(hexOut.textContent, "HEX copied!"));
    document.getElementById("cpCopyRgb")?.addEventListener("click", () => window.copyText(rgbOut.textContent, "RGB copied!"));
    document.getElementById("cpCopyHsl")?.addEventListener("click", () => window.copyText(hslOut.textContent, "HSL copied!"));
    document.getElementById("cpRandomBtn")?.addEventListener("click", () => {
      const arr = new Uint8Array(3);
      crypto.getRandomValues(arr);
      updateColor(rgbToHex(arr[0], arr[1], arr[2]));
    });

    updateColor("#0f62fe");
  }
});
