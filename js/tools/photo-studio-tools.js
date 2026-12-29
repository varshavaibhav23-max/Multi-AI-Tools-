/**
 * Toolora — Photo Studio Tools Module (Tools 31–34)
 * Migrated & upgraded from PhotoResizer Pro — 100% local in-browser processing.
 * 31. Exact KB Image Compressor (20KB / 50KB / 100KB / custom)
 * 32. Passport Size Photo Maker (3.5×4.5 cm @ 300 DPI print sheets)
 * 33. Signature Resizer (Clean B&W high contrast + optional KB cap)
 * 34. Image Rotate, Flip & Text Watermark
 */
document.addEventListener("DOMContentLoaded", function () {
  const toolId = document.body.getAttribute("data-tool");

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith("image/")) {
        return reject(new Error("Please select a valid image file (JPG, PNG, or WebP)."));
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => resolve({ img, dataUrl: reader.result });
        img.onerror = () => reject(new Error("Could not decode the selected image."));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.readAsDataURL(file);
    });
  }

  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Browser failed to encode the image."))),
        mime,
        quality
      );
    });
  }

  function stripExt(filename) {
    return (filename || "image").replace(/\.[^/.]+$/, "");
  }

  async function compressCanvasToTargetBytes(srcImg, maxBytes, mime, allowDownscale) {
    let w = srcImg.naturalWidth;
    let h = srcImg.naturalHeight;
    let bestBlob = null;
    let bestQ = 0.92;

    for (let scaleStep = 0; scaleStep < 8; scaleStep++) {
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(w));
      c.height = Math.max(1, Math.round(h));
      const ctx = c.getContext("2d");
      if (mime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, c.width, c.height);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(srcImg, 0, 0, c.width, c.height);

      // Binary search quality between 0.08 and 0.96
      let lo = 0.08;
      let hi = 0.96;
      let stepBlob = null;
      let stepQ = lo;

      for (let iter = 0; iter < 8; iter++) {
        const mid = (lo + hi) / 2;
        const b = await canvasToBlob(c, mime, mid);
        if (b.size <= maxBytes) {
          stepBlob = b;
          stepQ = mid;
          lo = mid;
        } else {
          hi = mid;
        }
      }

      if (stepBlob) {
        return { blob: stepBlob, quality: stepQ, width: c.width, height: c.height, hit: true };
      }

      bestBlob = await canvasToBlob(c, mime, 0.08);
      bestQ = 0.08;

      if (!allowDownscale || (w <= 160 && h <= 160)) {
        return { blob: bestBlob, quality: bestQ, width: c.width, height: c.height, hit: false };
      }
      w *= 0.82;
      h *= 0.82;
    }

    return { blob: bestBlob, quality: bestQ, width: Math.round(w), height: Math.round(h), hit: false };
  }

  /* =========================================================
     31. Exact KB Image Compressor
     ========================================================= */
  if (toolId === "compress-image-to-kb") {
    const dropzone = document.getElementById("kbDropzone");
    const fileInput = document.getElementById("kbFile");
    const workspace = document.getElementById("kbWorkspace");
    const targetInput = document.getElementById("kbTarget");
    const formatSel = document.getElementById("kbFormat");
    const downscaleChk = document.getElementById("kbDownscale");
    const origInfo = document.getElementById("kbOrigInfo");
    const outInfo = document.getElementById("kbOutInfo");
    const origImg = document.getElementById("kbOrigImg");
    const outImg = document.getElementById("kbOutImg");
    const runBtn = document.getElementById("kbRunBtn");
    const dlBtn = document.getElementById("kbDownloadBtn");

    let currentFile = null;
    let currentImg = null;
    let resultBlob = null;
    let resultUrl = null;

    async function runKbCompress() {
      if (!currentImg || !currentFile) return;
      const targetKb = Math.max(5, Math.min(10000, parseFloat(targetInput.value) || 50));
      targetInput.value = targetKb;
      const targetBytes = Math.round(targetKb * 1024);
      const mime = formatSel.value === "image/webp" ? "image/webp" : "image/jpeg";

      runBtn.disabled = true;
      outInfo.textContent = "Optimizing quality to match target size...";
      try {
        const res = await compressCanvasToTargetBytes(currentImg, targetBytes, mime, downscaleChk.checked);
        resultBlob = res.blob;
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        resultUrl = URL.createObjectURL(resultBlob);
        outImg.src = resultUrl;
        const pct = (((currentFile.size - resultBlob.size) / currentFile.size) * 100).toFixed(1);
        const statusNote = res.hit ? `Target met (≤ ${targetKb} KB)` : `Smallest achievable at current limits`;
        outInfo.textContent = `${window.formatBytes(resultBlob.size)} (${res.width}×${res.height} px • Q: ${Math.round(res.quality * 100)}%) — ${statusNote} • Saved ${pct}%`;
        window.showToast(res.hit ? `Compressed under ${targetKb} KB!` : "Reached minimum compression size.", res.hit ? "success" : "warning");
      } catch (err) {
        outInfo.textContent = `Error: ${err.message}`;
        window.showToast(err.message, "error");
      } finally {
        runBtn.disabled = false;
      }
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        origImg.src = loaded.dataUrl;
        origInfo.textContent = `${window.formatBytes(currentFile.size)} (${currentImg.naturalWidth}×${currentImg.naturalHeight} px)`;
        workspace.style.display = "block";
        await runKbCompress();
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    document.querySelectorAll("[data-kb-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        targetInput.value = btn.getAttribute("data-kb-preset");
        if (currentImg) runKbCompress();
      });
    });

    runBtn?.addEventListener("click", runKbCompress);
    formatSel?.addEventListener("change", () => { if (currentImg) runKbCompress(); });
    downscaleChk?.addEventListener("change", () => { if (currentImg) runKbCompress(); });

    dlBtn?.addEventListener("click", () => {
      if (!resultBlob || !currentFile) return;
      const ext = resultBlob.type === "image/webp" ? "webp" : "jpg";
      const kb = Math.round(resultBlob.size / 1024);
      window.downloadBlob(resultBlob, `${stripExt(currentFile.name)}-${kb}kb.${ext}`);
    });
  }

  /* =========================================================
     32. Passport Size Photo Maker (3.5×4.5 cm @ 300 DPI)
     ========================================================= */
  if (toolId === "passport-photo-maker") {
    const dropzone = document.getElementById("ppDropzone");
    const fileInput = document.getElementById("ppFile");
    const workspace = document.getElementById("ppWorkspace");
    const countSel = document.getElementById("ppCount");
    const borderInput = document.getElementById("ppBorder");
    const bgInput = document.getElementById("ppBg");
    const canvas = document.getElementById("ppCanvas");
    const infoEl = document.getElementById("ppInfo");
    const dlBtn = document.getElementById("ppDownloadBtn");

    let currentFile = null;
    let currentImg = null;

    function drawCover(ctx, img, dx, dy, dw, dh) {
      const targetRatio = dw / dh;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (imgRatio > targetRatio) {
        sw = sh * targetRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = sw / targetRatio;
        sy = (img.naturalHeight - sh) * 0.25; // favor head/upper framing
      }
      ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }

    function renderSheet() {
      if (!currentImg) return;
      const count = parseInt(countSel.value, 10) || 8;
      const border = borderInput.value || "#cbd5e1";
      const sheetBg = bgInput.value || "#ffffff";
      const pw = 413; // 3.5 cm @ 300 DPI
      const ph = 531; // 4.5 cm @ 300 DPI
      const ctx = canvas.getContext("2d");

      if (count === 1) {
        canvas.width = pw;
        canvas.height = ph;
        ctx.fillStyle = sheetBg;
        ctx.fillRect(0, 0, pw, ph);
        drawCover(ctx, currentImg, 0, 0, pw, ph);
        ctx.strokeStyle = border;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, pw - 4, ph - 4);
      } else {
        const cols = 4;
        const rows = Math.ceil(count / cols);
        const gap = 36;
        canvas.width = cols * pw + (cols + 1) * gap;
        canvas.height = rows * ph + (rows + 1) * gap;
        ctx.fillStyle = sheetBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        let drawn = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (drawn >= count) break;
            const x = gap + c * (pw + gap);
            const y = gap + r * (ph + gap);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(x, y, pw, ph);
            drawCover(ctx, currentImg, x, y, pw, ph);
            ctx.strokeStyle = border;
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, pw, ph);
            drawn++;
          }
        }
      }

      infoEl.textContent = `Sheet ready: ${count} photo${count === 1 ? "" : "s"} (${canvas.width}×${canvas.height} px • 300 DPI print proportions)`;
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        workspace.style.display = "block";
        renderSheet();
        window.showToast("Passport photo sheet generated!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    [countSel, borderInput, bgInput].forEach((el) => el?.addEventListener("input", renderSheet));
    document.getElementById("ppRenderBtn")?.addEventListener("click", renderSheet);

    dlBtn?.addEventListener("click", async () => {
      if (!currentImg || !currentFile) return;
      try {
        const blob = await canvasToBlob(canvas, "image/jpeg", 0.95);
        window.downloadBlob(blob, `${stripExt(currentFile.name)}-passport-${countSel.value}up.jpg`);
        window.showToast("Passport photo sheet downloaded!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });
  }

  /* =========================================================
     33. Signature Resizer (Exact Dimensions + Clean B&W)
     ========================================================= */
  if (toolId === "signature-resizer") {
    const dropzone = document.getElementById("sigDropzone");
    const fileInput = document.getElementById("sigFile");
    const workspace = document.getElementById("sigWorkspace");
    const wInput = document.getElementById("sigW");
    const hInput = document.getElementById("sigH");
    const bwChk = document.getElementById("sigBw");
    const threshRange = document.getElementById("sigThreshold");
    const threshVal = document.getElementById("sigThresholdVal");
    const maxKbInput = document.getElementById("sigMaxKb");
    const canvas = document.getElementById("sigCanvas");
    const infoEl = document.getElementById("sigInfo");
    const dlBtn = document.getElementById("sigDownloadBtn");

    let currentFile = null;
    let currentImg = null;
    let outBlob = null;

    async function renderSignature() {
      if (!currentImg) return;
      const w = Math.max(20, Math.min(2000, parseInt(wInput.value, 10) || 140));
      const h = Math.max(20, Math.min(2000, parseInt(hInput.value, 10) || 60));
      const thresh = parseInt(threshRange.value, 10) || 165;
      threshVal.textContent = thresh;

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);

      // Fit signature proportionally inside target box without distortion
      const scale = Math.min(w / currentImg.naturalWidth, h / currentImg.naturalHeight);
      const dw = currentImg.naturalWidth * scale;
      const dh = currentImg.naturalHeight * scale;
      ctx.drawImage(currentImg, (w - dw) / 2, (h - dh) / 2, dw, dh);

      if (bwChk.checked) {
        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          const v = lum > thresh ? 255 : Math.max(0, Math.min(255, Math.round((lum / thresh) * 90)));
          d[i] = d[i + 1] = d[i + 2] = v;
        }
        ctx.putImageData(imgData, 0, 0);
      }

      const maxKb = parseFloat(maxKbInput.value) || 0;
      try {
        let q = 0.9;
        let blob = await canvasToBlob(canvas, "image/jpeg", q);
        if (maxKb > 0) {
          const maxBytes = maxKb * 1024;
          while (blob.size > maxBytes && q > 0.15) {
            q -= 0.08;
            blob = await canvasToBlob(canvas, "image/jpeg", q);
          }
        }
        outBlob = blob;
        infoEl.textContent = `Output: ${w}×${h} px • ${window.formatBytes(blob.size)} (JPG)`;
      } catch (err) {
        window.showToast(err.message, "error");
      }
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        workspace.style.display = "block";
        await renderSignature();
        window.showToast("Signature processed!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    document.querySelectorAll("[data-sig-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [pw, ph, pkb] = btn.getAttribute("data-sig-preset").split(",");
        wInput.value = pw;
        hInput.value = ph;
        maxKbInput.value = pkb;
        if (currentImg) renderSignature();
      });
    });

    [wInput, hInput, bwChk, threshRange, maxKbInput].forEach((el) => el?.addEventListener("input", renderSignature));
    document.getElementById("sigApplyBtn")?.addEventListener("click", renderSignature);

    dlBtn?.addEventListener("click", () => {
      if (!outBlob || !currentFile) return;
      window.downloadBlob(outBlob, `${stripExt(currentFile.name)}-signature-${canvas.width}x${canvas.height}.jpg`);
      window.showToast("Signature downloaded!", "success");
    });
  }

  /* =========================================================
     34. Image Rotate, Flip & Text Watermark
     ========================================================= */
  if (toolId === "image-rotate-watermark") {
    const dropzone = document.getElementById("rwDropzone");
    const fileInput = document.getElementById("rwFile");
    const workspace = document.getElementById("rwWorkspace");
    const wmText = document.getElementById("rwText");
    const wmPos = document.getElementById("rwPos");
    const wmColor = document.getElementById("rwColor");
    const wmOpacity = document.getElementById("rwOpacity");
    const wmOpacityVal = document.getElementById("rwOpacityVal");
    const wmSize = document.getElementById("rwSize");
    const formatSel = document.getElementById("rwFormat");
    const canvas = document.getElementById("rwCanvas");
    const infoEl = document.getElementById("rwInfo");
    const dlBtn = document.getElementById("rwDownloadBtn");

    let currentFile = null;
    let currentImg = null;
    let rotation = 0; // degrees (0, 90, 180, 270)
    let flipH = false;
    let flipV = false;

    function renderCanvas() {
      if (!currentImg) return;
      const rad = (rotation * Math.PI) / 180;
      const swap = rotation === 90 || rotation === 270;
      const cw = swap ? currentImg.naturalHeight : currentImg.naturalWidth;
      const ch = swap ? currentImg.naturalWidth : currentImg.naturalHeight;

      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d");
      if (formatSel.value === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, cw, ch);
      } else {
        ctx.clearRect(0, 0, cw, ch);
      }

      ctx.save();
      ctx.translate(cw / 2, ch / 2);
      ctx.rotate(rad);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(currentImg, -currentImg.naturalWidth / 2, -currentImg.naturalHeight / 2);
      ctx.restore();

      const text = (wmText.value || "").trim();
      const op = Math.max(0.05, Math.min(1, parseInt(wmOpacity.value, 10) / 100));
      wmOpacityVal.textContent = `${wmOpacity.value}%`;

      if (text) {
        const px = Math.max(12, Math.min(300, parseInt(wmSize.value, 10) || Math.round(cw / 20)));
        ctx.save();
        ctx.globalAlpha = op;
        ctx.font = `700 ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.fillStyle = wmColor.value || "#ffffff";
        ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
        ctx.lineWidth = Math.max(2, Math.round(px / 14));
        const pad = Math.max(16, Math.round(Math.min(cw, ch) * 0.04));
        const pos = wmPos.value;

        let x = cw - pad;
        let y = ch - pad;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";

        if (pos === "top-left") { x = pad; y = pad; ctx.textAlign = "left"; ctx.textBaseline = "top"; }
        else if (pos === "top-right") { x = cw - pad; y = pad; ctx.textAlign = "right"; ctx.textBaseline = "top"; }
        else if (pos === "bottom-left") { x = pad; y = ch - pad; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; }
        else if (pos === "center") { x = cw / 2; y = ch / 2; ctx.textAlign = "center"; ctx.textBaseline = "middle"; }

        ctx.strokeText(text, x, y);
        ctx.fillText(text, x, y);
        ctx.restore();
      }

      infoEl.textContent = `Output: ${cw}×${ch} px • Rotation: ${rotation}°${flipH ? " • Flip H" : ""}${flipV ? " • Flip V" : ""}`;
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        rotation = 0;
        flipH = false;
        flipV = false;
        wmSize.value = Math.max(18, Math.min(180, Math.round(currentImg.naturalWidth / 18)));
        workspace.style.display = "block";
        renderCanvas();
        window.showToast("Image ready to rotate, flip & watermark!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    document.getElementById("rwRotLeftBtn")?.addEventListener("click", () => { rotation = (rotation + 270) % 360; renderCanvas(); });
    document.getElementById("rwRotRightBtn")?.addEventListener("click", () => { rotation = (rotation + 90) % 360; renderCanvas(); });
    document.getElementById("rwFlipHBtn")?.addEventListener("click", () => { flipH = !flipH; renderCanvas(); });
    document.getElementById("rwFlipVBtn")?.addEventListener("click", () => { flipV = !flipV; renderCanvas(); });
    document.getElementById("rwResetBtn")?.addEventListener("click", () => {
      rotation = 0; flipH = false; flipV = false; wmText.value = "";
      renderCanvas();
    });

    [wmText, wmPos, wmColor, wmOpacity, wmSize, formatSel].forEach((el) => el?.addEventListener("input", renderCanvas));

    dlBtn?.addEventListener("click", async () => {
      if (!currentImg || !currentFile) return;
      try {
        const mime = formatSel.value;
        const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
        const blob = await canvasToBlob(canvas, mime, 0.92);
        window.downloadBlob(blob, `${stripExt(currentFile.name)}-edited.${ext}`);
        window.showToast("Edited image downloaded!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });
  }
});
