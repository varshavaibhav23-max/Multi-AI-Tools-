/**
 * Toolora — Image Tools Module (Tools 6–10)
 * Uses HTML5 Canvas & FileReader APIs — 100% local in-browser processing.
 * 6. Image Compressor
 * 7. Image Resizer
 * 8. Image Format Converter
 * 9. Image Cropper
 * 10. Image to Base64 Converter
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
        (blob) => (blob ? resolve(blob) : reject(new Error("Browser failed to encode the image format."))),
        mime,
        quality
      );
    });
  }

  function stripExt(filename) {
    return filename.replace(/\.[^/.]+$/, "");
  }

  /* =========================================================
     6. Image Compressor
     ========================================================= */
  if (toolId === "image-compressor") {
    const dropzone = document.getElementById("icDropzone");
    const fileInput = document.getElementById("icFile");
    const workspace = document.getElementById("icWorkspace");
    const qualityRange = document.getElementById("icQuality");
    const qualityVal = document.getElementById("icQualityVal");
    const maxWidthInput = document.getElementById("icMaxWidth");
    const formatSelect = document.getElementById("icFormat");
    const origImg = document.getElementById("icOrigImg");
    const compImg = document.getElementById("icCompImg");
    const origSizeEl = document.getElementById("icOrigSize");
    const compSizeEl = document.getElementById("icCompSize");
    const savedEl = document.getElementById("icSaved");
    const downloadBtn = document.getElementById("icDownloadBtn");

    let currentFile = null;
    let currentImg = null;
    let compressedBlob = null;
    let compressedUrl = null;

    async function runCompress() {
      if (!currentImg || !currentFile) return;
      const quality = parseInt(qualityRange.value, 10) / 100;
      qualityVal.textContent = `${qualityRange.value}%`;

      let w = currentImg.naturalWidth;
      let h = currentImg.naturalHeight;
      const maxW = parseInt(maxWidthInput.value, 10);
      if (Number.isFinite(maxW) && maxW > 0 && w > maxW) {
        h = Math.round((h * maxW) / w);
        w = maxW;
      }

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");

      const mime = formatSelect.value === "original"
        ? (["image/jpeg", "image/webp", "image/png"].includes(currentFile.type) ? currentFile.type : "image/jpeg")
        : formatSelect.value;

      if (mime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(currentImg, 0, 0, w, h);

      try {
        compressedBlob = await canvasToBlob(canvas, mime, quality);
        if (compressedUrl) URL.revokeObjectURL(compressedUrl);
        compressedUrl = URL.createObjectURL(compressedBlob);
        compImg.src = compressedUrl;
        origSizeEl.textContent = `${window.formatBytes(currentFile.size)} (${currentImg.naturalWidth}×${currentImg.naturalHeight})`;
        compSizeEl.textContent = `${window.formatBytes(compressedBlob.size)} (${w}×${h})`;

        const diff = currentFile.size - compressedBlob.size;
        const pct = ((diff / currentFile.size) * 100).toFixed(1);
        savedEl.textContent = diff >= 0 ? `Saved ${pct}%` : `+${Math.abs(pct)}% larger (try WebP/JPG)`;
      } catch (err) {
        window.showToast(err.message, "error");
      }
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        origImg.src = loaded.dataUrl;
        workspace.style.display = "block";
        await runCompress();
        window.showToast("Image loaded and compressed!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    qualityRange.addEventListener("input", () => { qualityVal.textContent = `${qualityRange.value}%`; });
    qualityRange.addEventListener("change", runCompress);
    formatSelect.addEventListener("change", runCompress);
    maxWidthInput.addEventListener("change", runCompress);
    document.getElementById("icCompressBtn")?.addEventListener("click", runCompress);

    downloadBtn?.addEventListener("click", () => {
      if (!compressedBlob || !currentFile) return;
      const ext = compressedBlob.type === "image/png" ? "png" : compressedBlob.type === "image/webp" ? "webp" : "jpg";
      window.downloadBlob(compressedBlob, `${stripExt(currentFile.name)}-compressed.${ext}`);
    });
  }

  /* =========================================================
     7. Image Resizer
     ========================================================= */
  if (toolId === "image-resizer") {
    const dropzone = document.getElementById("irDropzone");
    const fileInput = document.getElementById("irFile");
    const workspace = document.getElementById("irWorkspace");
    const widthInput = document.getElementById("irWidth");
    const heightInput = document.getElementById("irHeight");
    const lockRatio = document.getElementById("irLockRatio");
    const formatSelect = document.getElementById("irFormat");
    const origDimEl = document.getElementById("irOrigDim");
    const canvas = document.getElementById("irCanvas");
    const outInfo = document.getElementById("irOutInfo");

    let currentFile = null;
    let currentImg = null;
    let ratio = 1;

    function drawResized() {
      if (!currentImg) return;
      let w = Math.max(1, parseInt(widthInput.value, 10) || currentImg.naturalWidth);
      let h = Math.max(1, parseInt(heightInput.value, 10) || currentImg.naturalHeight);
      if (w > 8000 || h > 8000) {
        if (lockRatio.checked) {
          const s = Math.min(8000 / w, 8000 / h);
          w = Math.max(1, Math.round(w * s));
          h = Math.max(1, Math.round(h * s));
        } else {
          w = Math.min(8000, w);
          h = Math.min(8000, h);
        }
        widthInput.value = w;
        heightInput.value = h;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (formatSelect.value === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(currentImg, 0, 0, w, h);
      outInfo.textContent = `Output dimensions: ${w} × ${h} px`;
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        ratio = currentImg.naturalWidth / currentImg.naturalHeight;
        widthInput.value = currentImg.naturalWidth;
        heightInput.value = currentImg.naturalHeight;
        origDimEl.textContent = `${currentImg.naturalWidth} × ${currentImg.naturalHeight} px (${window.formatBytes(currentFile.size)})`;
        workspace.style.display = "block";
        drawResized();
        window.showToast("Image ready to resize!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    widthInput.addEventListener("input", () => {
      if (lockRatio.checked && currentImg && widthInput.value) {
        heightInput.value = Math.max(1, Math.round(parseFloat(widthInput.value) / ratio));
      }
      drawResized();
    });

    heightInput.addEventListener("input", () => {
      if (lockRatio.checked && currentImg && heightInput.value) {
        widthInput.value = Math.max(1, Math.round(parseFloat(heightInput.value) * ratio));
      }
      drawResized();
    });

    document.querySelectorAll("[data-scale]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!currentImg) return;
        const pct = parseFloat(btn.getAttribute("data-scale"));
        widthInput.value = Math.max(1, Math.round(currentImg.naturalWidth * pct));
        heightInput.value = Math.max(1, Math.round(currentImg.naturalHeight * pct));
        drawResized();
      });
    });

    formatSelect.addEventListener("change", drawResized);

    document.getElementById("irDownloadBtn")?.addEventListener("click", async () => {
      if (!currentImg || !currentFile) return;
      try {
        const mime = formatSelect.value;
        const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
        const blob = await canvasToBlob(canvas, mime, 0.92);
        window.downloadBlob(blob, `${stripExt(currentFile.name)}-${canvas.width}x${canvas.height}.${ext}`);
        window.showToast("Resized image downloaded!", "success");
      } catch (err) {
        window.showToast(err.message || "Failed to export resized image.", "error");
      }
    });
  }

  /* =========================================================
     8. Image Format Converter
     ========================================================= */
  if (toolId === "image-format-converter") {
    const dropzone = document.getElementById("ifcDropzone");
    const fileInput = document.getElementById("ifcFile");
    const workspace = document.getElementById("ifcWorkspace");
    const targetFormat = document.getElementById("ifcFormat");
    const qualityRange = document.getElementById("ifcQuality");
    const qualityVal = document.getElementById("ifcQualityVal");
    const bgInput = document.getElementById("ifcBg");
    const previewImg = document.getElementById("ifcPreview");
    const metaEl = document.getElementById("ifcMeta");

    let currentFile = null;
    let currentImg = null;
    let convertedBlob = null;
    let convertedUrl = null;

    async function convertImage() {
      if (!currentImg || !currentFile) return;
      const mime = targetFormat.value;
      const q = parseInt(qualityRange.value, 10) / 100;
      qualityVal.textContent = `${qualityRange.value}%`;

      const canvas = document.createElement("canvas");
      canvas.width = currentImg.naturalWidth;
      canvas.height = currentImg.naturalHeight;
      const ctx = canvas.getContext("2d");

      if (mime === "image/jpeg") {
        ctx.fillStyle = bgInput.value || "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(currentImg, 0, 0);

      try {
        convertedBlob = await canvasToBlob(canvas, mime, q);
        if (convertedUrl) URL.revokeObjectURL(convertedUrl);
        convertedUrl = URL.createObjectURL(convertedBlob);
        previewImg.src = convertedUrl;
        const ext = mime.split("/")[1].toUpperCase();
        metaEl.textContent = `Original: ${currentFile.type || "image"} (${window.formatBytes(currentFile.size)}) → Converted: ${ext} (${window.formatBytes(convertedBlob.size)})`;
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
        await convertImage();
        window.showToast("Image converted!", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    targetFormat.addEventListener("change", convertImage);
    qualityRange.addEventListener("input", () => { qualityVal.textContent = `${qualityRange.value}%`; });
    qualityRange.addEventListener("change", convertImage);
    bgInput.addEventListener("change", convertImage);
    document.getElementById("ifcConvertBtn")?.addEventListener("click", convertImage);

    document.getElementById("ifcDownloadBtn")?.addEventListener("click", () => {
      if (!convertedBlob || !currentFile) return;
      const ext = convertedBlob.type === "image/png" ? "png" : convertedBlob.type === "image/webp" ? "webp" : "jpg";
      window.downloadBlob(convertedBlob, `${stripExt(currentFile.name)}.${ext}`);
    });
  }

  /* =========================================================
     9. Image Cropper
     ========================================================= */
  if (toolId === "image-cropper") {
    const dropzone = document.getElementById("cropDropzone");
    const fileInput = document.getElementById("cropFile");
    const workspace = document.getElementById("cropWorkspace");
    const stageCanvas = document.getElementById("cropCanvas");
    const previewCanvas = document.getElementById("cropPreviewCanvas");
    const xInput = document.getElementById("cropX");
    const yInput = document.getElementById("cropY");
    const wInput = document.getElementById("cropW");
    const hInput = document.getElementById("cropH");
    const aspectSelect = document.getElementById("cropAspect");
    const formatSelect = document.getElementById("cropFormat");

    let currentFile = null;
    let currentImg = null;
    let displayScale = 1;
    let crop = { x: 0, y: 0, w: 100, h: 100 };
    let dragState = null;

    function clampCrop() {
      if (!currentImg) return;
      const maxW = currentImg.naturalWidth;
      const maxH = currentImg.naturalHeight;
      crop.w = Math.max(10, Math.min(maxW, Math.round(crop.w)));
      crop.h = Math.max(10, Math.min(maxH, Math.round(crop.h)));
      crop.x = Math.max(0, Math.min(maxW - crop.w, Math.round(crop.x)));
      crop.y = Math.max(0, Math.min(maxH - crop.h, Math.round(crop.y)));
      xInput.value = crop.x;
      yInput.value = crop.y;
      wInput.value = crop.w;
      hInput.value = crop.h;
    }

    function renderStageAndPreview() {
      if (!currentImg) return;
      clampCrop();
      const ctx = stageCanvas.getContext("2d");
      const sw = stageCanvas.width;
      const sh = stageCanvas.height;

      ctx.clearRect(0, 0, sw, sh);
      ctx.drawImage(currentImg, 0, 0, sw, sh);

      // Dim outside crop box
      ctx.fillStyle = "rgba(15, 23, 42, 0.52)";
      ctx.fillRect(0, 0, sw, sh);

      const dx = crop.x * displayScale;
      const dy = crop.y * displayScale;
      const dw = crop.w * displayScale;
      const dh = crop.h * displayScale;

      ctx.save();
      ctx.beginPath();
      ctx.rect(dx, dy, dw, dh);
      ctx.clip();
      ctx.drawImage(currentImg, 0, 0, sw, sh);
      ctx.restore();

      // Crop border & rule-of-thirds grid
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.strokeRect(dx, dy, dw, dh);
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(dx + dw / 3, dy); ctx.lineTo(dx + dw / 3, dy + dh);
      ctx.moveTo(dx + (2 * dw) / 3, dy); ctx.lineTo(dx + (2 * dw) / 3, dy + dh);
      ctx.moveTo(dx, dy + dh / 3); ctx.lineTo(dx + dw, dy + dh / 3);
      ctx.moveTo(dx, dy + (2 * dh) / 3); ctx.lineTo(dx + dw, dy + (2 * dh) / 3);
      ctx.stroke();

      // Update live cropped output preview
      previewCanvas.width = crop.w;
      previewCanvas.height = crop.h;
      const pctx = previewCanvas.getContext("2d");
      if (formatSelect.value === "image/jpeg") {
        pctx.fillStyle = "#ffffff";
        pctx.fillRect(0, 0, crop.w, crop.h);
      }
      pctx.drawImage(currentImg, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    }

    function applyAspectRatio() {
      if (!currentImg || aspectSelect.value === "free") return;
      const [rw, rh] = aspectSelect.value.split(":").map(Number);
      const ratio = rw / rh;
      let newW = currentImg.naturalWidth * 0.8;
      let newH = newW / ratio;
      if (newH > currentImg.naturalHeight * 0.8) {
        newH = currentImg.naturalHeight * 0.8;
        newW = newH * ratio;
      }
      crop.w = Math.round(newW);
      crop.h = Math.round(newH);
      crop.x = Math.round((currentImg.naturalWidth - crop.w) / 2);
      crop.y = Math.round((currentImg.naturalHeight - crop.h) / 2);
      renderStageAndPreview();
    }

    function getCanvasPoint(evt) {
      const rect = stageCanvas.getBoundingClientRect();
      const scaleX = stageCanvas.width / rect.width;
      const scaleY = stageCanvas.height / rect.height;
      return {
        x: ((evt.clientX - rect.left) * scaleX) / displayScale,
        y: ((evt.clientY - rect.top) * scaleY) / displayScale
      };
    }

    stageCanvas.addEventListener("pointerdown", (e) => {
      if (!currentImg) return;
      stageCanvas.setPointerCapture(e.pointerId);
      const pt = getCanvasPoint(e);
      dragState = { startX: pt.x, startY: pt.y };
    });

    stageCanvas.addEventListener("pointermove", (e) => {
      if (!dragState || !currentImg) return;
      const pt = getCanvasPoint(e);
      let x = Math.min(dragState.startX, pt.x);
      let y = Math.min(dragState.startY, pt.y);
      let w = Math.abs(pt.x - dragState.startX);
      let h = Math.abs(pt.y - dragState.startY);

      if (aspectSelect.value !== "free") {
        const [rw, rh] = aspectSelect.value.split(":").map(Number);
        const ratio = rw / rh;
        h = w / ratio;
        if (x + w > currentImg.naturalWidth) {
          w = currentImg.naturalWidth - x;
          h = w / ratio;
        }
        if (y + h > currentImg.naturalHeight) {
          h = currentImg.naturalHeight - y;
          w = h * ratio;
        }
      }
      if (w > 10 && h > 10) {
        crop = { x, y, w, h };
        renderStageAndPreview();
      }
    });

    stageCanvas.addEventListener("pointerup", () => { dragState = null; });

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        currentFile = files[0];
        const loaded = await loadImageFromFile(currentFile);
        currentImg = loaded.img;
        const maxDisplayW = 680;
        displayScale = currentImg.naturalWidth > maxDisplayW ? maxDisplayW / currentImg.naturalWidth : 1;
        stageCanvas.width = Math.round(currentImg.naturalWidth * displayScale);
        stageCanvas.height = Math.round(currentImg.naturalHeight * displayScale);

        crop = {
          x: Math.round(currentImg.naturalWidth * 0.1),
          y: Math.round(currentImg.naturalHeight * 0.1),
          w: Math.round(currentImg.naturalWidth * 0.8),
          h: Math.round(currentImg.naturalHeight * 0.8)
        };
        workspace.style.display = "block";
        renderStageAndPreview();
        window.showToast("Drag on the image or enter exact dimensions to crop.", "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    [xInput, yInput, wInput, hInput].forEach((inp) => {
      inp.addEventListener("input", () => {
        crop.x = parseInt(xInput.value, 10) || 0;
        crop.y = parseInt(yInput.value, 10) || 0;
        crop.w = parseInt(wInput.value, 10) || 50;
        crop.h = parseInt(hInput.value, 10) || 50;
        renderStageAndPreview();
      });
    });

    aspectSelect.addEventListener("change", applyAspectRatio);
    formatSelect.addEventListener("change", renderStageAndPreview);

    document.getElementById("cropResetBtn")?.addEventListener("click", () => {
      if (!currentImg) return;
      crop = { x: 0, y: 0, w: currentImg.naturalWidth, h: currentImg.naturalHeight };
      aspectSelect.value = "free";
      renderStageAndPreview();
    });

    document.getElementById("cropDownloadBtn")?.addEventListener("click", async () => {
      if (!currentImg || !currentFile) return;
      try {
        const mime = formatSelect.value;
        const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
        const blob = await canvasToBlob(previewCanvas, mime, 0.92);
        window.downloadBlob(blob, `${stripExt(currentFile.name)}-cropped.${ext}`);
        window.showToast("Cropped image downloaded!", "success");
      } catch (err) {
        window.showToast(err.message || "Failed to export cropped image.", "error");
      }
    });
  }

  /* =========================================================
     10. Image to Base64 Converter
     ========================================================= */
  if (toolId === "image-to-base64") {
    const dropzone = document.getElementById("i64Dropzone");
    const fileInput = document.getElementById("i64File");
    const workspace = document.getElementById("i64Workspace");
    const preview = document.getElementById("i64Preview");
    const output = document.getElementById("i64Output");
    const formatSel = document.getElementById("i64Format");
    const infoEl = document.getElementById("i64Info");

    let rawDataUrl = "";
    let fileName = "";

    function renderOutput() {
      if (!rawDataUrl) return;
      const fmt = formatSel.value;
      if (fmt === "uri") {
        output.value = rawDataUrl;
      } else if (fmt === "raw") {
        output.value = rawDataUrl.split(",")[1] || "";
      } else if (fmt === "img") {
        output.value = `<img src="${rawDataUrl}" alt="${window.escapeHtml(stripExt(fileName))}" />`;
      } else if (fmt === "css") {
        output.value = `background-image: url("${rawDataUrl}");`;
      }
      infoEl.textContent = `Encoded string length: ${output.value.length.toLocaleString()} characters`;
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      try {
        const file = files[0];
        fileName = file.name;
        const loaded = await loadImageFromFile(file);
        rawDataUrl = loaded.dataUrl;
        preview.src = rawDataUrl;
        workspace.style.display = "block";
        renderOutput();
        window.showToast(`Encoded ${file.name} (${window.formatBytes(file.size)})!`, "success");
      } catch (err) {
        window.showToast(err.message, "error");
      }
    });

    formatSel.addEventListener("change", renderOutput);
    document.getElementById("i64CopyBtn")?.addEventListener("click", () => window.copyText(output.value, "Base64 string copied!"));
    document.getElementById("i64DownloadBtn")?.addEventListener("click", () => {
      if (!output.value) return;
      window.downloadBlob(new Blob([output.value], { type: "text/plain;charset=utf-8" }), `${stripExt(fileName || "image")}-base64.txt`);
    });
  }
});
