/**
 * Toolora — PDF Tools Module (Tools 21–25)
 * Uses local open-source libraries: pdf-lib, pdf.js (pdfjs-dist), and JSZip.
 * All PDF files are processed locally inside the user's browser — never uploaded.
 * 21. PDF Merger
 * 22. PDF Splitter
 * 23. PDF to Image Converter
 * 24. Image to PDF Converter
 * 25. PDF Page Numbering Tool
 */
document.addEventListener("DOMContentLoaded", function () {
  const toolId = document.body.getAttribute("data-tool");

  // Configure PDF.js worker path when available
  if (window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = "../js/vendor/pdf.worker.min.js";
  }

  function parsePageRanges(rangeStr, totalPages) {
    const pages = new Set();
    const parts = (rangeStr || "").split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) {
      for (let i = 1; i <= totalPages; i++) pages.add(i - 1);
      return Array.from(pages);
    }
    for (const part of parts) {
      const m = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        const start = Math.max(1, parseInt(m[1], 10));
        const end = Math.min(totalPages, parseInt(m[2], 10));
        if (start <= end) {
          for (let i = start; i <= end; i++) pages.add(i - 1);
        }
      } else if (/^\d+$/.test(part)) {
        const num = parseInt(part, 10);
        if (num >= 1 && num <= totalPages) pages.add(num - 1);
      } else {
        throw new Error(`Invalid page range entry: "${part}". Use format like 1-3, 5, 7-9.`);
      }
    }
    return Array.from(pages).sort((a, b) => a - b);
  }

  /* =========================================================
     21. PDF Merger
     ========================================================= */
  if (toolId === "pdf-merger") {
    const dropzone = document.getElementById("pmDropzone");
    const fileInput = document.getElementById("pmFile");
    const listEl = document.getElementById("pmList");
    const mergeBtn = document.getElementById("pmMergeBtn");
    const clearBtn = document.getElementById("pmClearBtn");
    const statusEl = document.getElementById("pmStatus");

    let pdfItems = [];

    function renderList() {
      if (pdfItems.length === 0) {
        listEl.innerHTML = "";
        mergeBtn.disabled = true;
        return;
      }
      mergeBtn.disabled = pdfItems.length < 2;
      listEl.innerHTML = pdfItems.map((item, idx) => `
        <div class="file-item">
          <div class="file-item-info">
            <span class="tool-icon cat-pdf" style="width:36px;height:36px;border-radius:8px;">PDF</span>
            <div style="min-width:0;">
              <div class="file-item-name">${window.escapeHtml(item.name)}</div>
              <div class="file-item-meta">${item.pages} page${item.pages === 1 ? "" : "s"} • ${window.formatBytes(item.size)}</div>
            </div>
          </div>
          <div class="file-item-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-move="up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} aria-label="Move up">↑</button>
            <button type="button" class="btn btn-secondary btn-sm" data-move="down" data-idx="${idx}" ${idx === pdfItems.length - 1 ? "disabled" : ""} aria-label="Move down">↓</button>
            <button type="button" class="btn btn-danger btn-sm" data-remove="${idx}" aria-label="Remove file">✕</button>
          </div>
        </div>
      `).join("");

      listEl.querySelectorAll("[data-move]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = parseInt(btn.getAttribute("data-idx"), 10);
          const dir = btn.getAttribute("data-move") === "up" ? -1 : 1;
          const j = i + dir;
          if (j >= 0 && j < pdfItems.length) {
            [pdfItems[i], pdfItems[j]] = [pdfItems[j], pdfItems[i]];
            renderList();
          }
        });
      });

      listEl.querySelectorAll("[data-remove]").forEach((btn) => {
        btn.addEventListener("click", () => {
          pdfItems.splice(parseInt(btn.getAttribute("data-remove"), 10), 1);
          renderList();
        });
      });
    }

    window.initDropzone(dropzone, fileInput, async (files) => {
      if (!window.PDFLib) return window.showToast("PDF library failed to load.", "error");
      for (const file of files) {
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
          window.showToast(`Skipped "${file.name}" (not a PDF).`, "warning");
          continue;
        }
        try {
          const buf = await file.arrayBuffer();
          const doc = await window.PDFLib.PDFDocument.load(buf, { ignoreEncryption: false });
          pdfItems.push({ name: file.name, size: file.size, pages: doc.getPageCount(), buffer: buf });
        } catch (err) {
          window.showToast(`Could not open "${file.name}". It may be encrypted or corrupted.`, "error");
        }
      }
      renderList();
      if (pdfItems.length > 0) window.showToast(`${pdfItems.length} PDF file(s) ready.`, "success");
    });

    mergeBtn?.addEventListener("click", async () => {
      if (pdfItems.length < 2) return;
      mergeBtn.disabled = true;
      statusEl.innerHTML = '<span class="spinner"></span> Merging PDF files locally...';
      try {
        const merged = await window.PDFLib.PDFDocument.create();
        for (const item of pdfItems) {
          const src = await window.PDFLib.PDFDocument.load(item.buffer);
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        const bytes = await merged.save();
        window.downloadBlob(new Blob([bytes], { type: "application/pdf" }), "merged-document.pdf");
        statusEl.textContent = `Success! Merged ${pdfItems.length} files (${merged.getPageCount()} total pages).`;
        window.showToast("Merged PDF downloaded!", "success");
      } catch (err) {
        statusEl.textContent = `Error: ${err.message}`;
        window.showToast("Failed to merge PDFs.", "error");
      } finally {
        mergeBtn.disabled = pdfItems.length < 2;
      }
    });

    clearBtn?.addEventListener("click", () => { pdfItems = []; statusEl.textContent = ""; renderList(); });
  }

  /* =========================================================
     22. PDF Splitter
     ========================================================= */
  if (toolId === "pdf-splitter") {
    const dropzone = document.getElementById("psDropzone");
    const fileInput = document.getElementById("psFile");
    const workspace = document.getElementById("psWorkspace");
    const infoEl = document.getElementById("psInfo");
    const rangeInput = document.getElementById("psRange");
    const splitBtn = document.getElementById("psSplitBtn");
    const statusEl = document.getElementById("psStatus");

    let currentBuf = null;
    let totalPages = 0;
    let fileName = "document";

    window.initDropzone(dropzone, fileInput, async (files) => {
      const file = files[0];
      if (!file) return;
      if (!window.PDFLib) return window.showToast("PDF library failed to load.", "error");
      try {
        currentBuf = await file.arrayBuffer();
        const doc = await window.PDFLib.PDFDocument.load(currentBuf);
        totalPages = doc.getPageCount();
        fileName = file.name.replace(/\.pdf$/i, "");
        infoEl.textContent = `${file.name} — ${totalPages} page${totalPages === 1 ? "" : "s"} (${window.formatBytes(file.size)})`;
        rangeInput.placeholder = `e.g., 1-${Math.min(3, totalPages)}, ${totalPages}`;
        rangeInput.value = `1-${totalPages}`;
        workspace.style.display = "block";
        statusEl.textContent = "";
        window.showToast("PDF loaded!", "success");
      } catch (_) {
        window.showToast("Could not load this PDF. It may be encrypted or invalid.", "error");
      }
    });

    splitBtn?.addEventListener("click", async () => {
      if (!currentBuf) return;
      try {
        const indices = parsePageRanges(rangeInput.value, totalPages);
        if (indices.length === 0) throw new Error("No valid pages matched that range.");
        splitBtn.disabled = true;
        statusEl.innerHTML = '<span class="spinner"></span> Extracting selected pages...';
        const src = await window.PDFLib.PDFDocument.load(currentBuf);
        const out = await window.PDFLib.PDFDocument.create();
        const pages = await out.copyPages(src, indices);
        pages.forEach((p) => out.addPage(p));
        const bytes = await out.save();
        window.downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${fileName}-extracted.pdf`);
        statusEl.textContent = `Extracted ${indices.length} page(s) successfully!`;
        window.showToast("Split PDF downloaded!", "success");
      } catch (err) {
        statusEl.textContent = err.message;
        window.showToast(err.message, "error");
      } finally {
        splitBtn.disabled = false;
      }
    });
  }

  /* =========================================================
     23. PDF to Image Converter
     ========================================================= */
  if (toolId === "pdf-to-image") {
    const dropzone = document.getElementById("p2iDropzone");
    const fileInput = document.getElementById("p2iFile");
    const workspace = document.getElementById("p2iWorkspace");
    const formatSel = document.getElementById("p2iFormat");
    const scaleSel = document.getElementById("p2iScale");
    const convertBtn = document.getElementById("p2iConvertBtn");
    const zipBtn = document.getElementById("p2iZipBtn");
    const progressFill = document.getElementById("p2iProgress");
    const statusEl = document.getElementById("p2iStatus");
    const gallery = document.getElementById("p2iGallery");

    let currentBytes = null;
    let fileName = "pdf";
    let renderedPages = [];

    window.initDropzone(dropzone, fileInput, async (files) => {
      const file = files[0];
      if (!file) return;
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        window.showToast("Please select a valid PDF file.", "warning");
        return;
      }
      try {
        currentBytes = new Uint8Array(await file.arrayBuffer());
        fileName = file.name.replace(/\.pdf$/i, "");
        workspace.style.display = "block";
        gallery.innerHTML = "";
        renderedPages = [];
        zipBtn.disabled = true;
        progressFill.style.width = "0%";
        statusEl.textContent = `Loaded "${file.name}" (${window.formatBytes(file.size)}). Click Convert to Images.`;
      } catch (err) {
        window.showToast("Could not read this PDF file.", "error");
      }
    });

    convertBtn?.addEventListener("click", async () => {
      if (!currentBytes || !window.pdfjsLib) return window.showToast("Please upload a PDF file first.", "warning");
      convertBtn.disabled = true;
      zipBtn.disabled = true;
      gallery.innerHTML = "";
      renderedPages = [];

      const mime = formatSel.value;
      const ext = mime === "image/jpeg" ? "jpg" : "png";
      const scale = parseFloat(scaleSel.value) || 1.5;

      try {
        const pdf = await window.pdfjsLib.getDocument({ data: currentBytes.slice() }).promise;
        const total = pdf.numPages;

        for (let i = 1; i <= total; i++) {
          statusEl.textContent = `Rendering page ${i} of ${total}...`;
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: ctx, viewport }).promise;
          const dataUrl = canvas.toDataURL(mime, 0.92);
          const outName = `${fileName}-page-${i}.${ext}`;
          renderedPages.push({ name: outName, dataUrl });

          const card = document.createElement("div");
          card.className = "pdf-page-card";
          card.innerHTML = `
            <img src="${dataUrl}" alt="Page ${i}" loading="lazy">
            <div class="page-meta">
              <span>Page ${i}</span>
              <button type="button" class="btn btn-primary btn-sm">Download</button>
            </div>`;
          card.querySelector("button").addEventListener("click", () => window.downloadDataUrl(dataUrl, outName));
          gallery.appendChild(card);

          progressFill.style.width = `${Math.round((i / total) * 100)}%`;
        }

        statusEl.textContent = `Converted ${total} page${total === 1 ? "" : "s"} to ${ext.toUpperCase()}!`;
        zipBtn.disabled = renderedPages.length === 0;
        window.showToast(`All ${total} pages converted!`, "success");
      } catch (err) {
        statusEl.textContent = `Error converting PDF: ${err.message}. Note: serve this site via HTTP/HTTPS (not file://) so the PDF worker can run.`;
        window.showToast("Failed to render PDF pages.", "error");
      } finally {
        convertBtn.disabled = false;
      }
    });

    zipBtn?.addEventListener("click", async () => {
      if (!renderedPages.length || !window.JSZip) return;
      const zip = new window.JSZip();
      renderedPages.forEach((p) => {
        zip.file(p.name, p.dataUrl.split(",")[1], { base64: true });
      });
      const blob = await zip.generateAsync({ type: "blob" });
      window.downloadBlob(blob, `${fileName}-images.zip`);
      window.showToast("ZIP archive downloaded!", "success");
    });
  }

  /* =========================================================
     24. Image to PDF Converter
     ========================================================= */
  if (toolId === "image-to-pdf") {
    const dropzone = document.getElementById("i2pDropzone");
    const fileInput = document.getElementById("i2pFile");
    const listEl = document.getElementById("i2pList");
    const pageSizeSel = document.getElementById("i2pPageSize");
    const orientSel = document.getElementById("i2pOrientation");
    const marginSel = document.getElementById("i2pMargin");
    const convertBtn = document.getElementById("i2pConvertBtn");
    const clearBtn = document.getElementById("i2pClearBtn");
    const statusEl = document.getElementById("i2pStatus");

    let images = [];

    function renderList() {
      convertBtn.disabled = images.length === 0;
      listEl.innerHTML = images.map((img, i) => `
        <div class="file-item">
          <div class="file-item-info">
            <img src="${img.dataUrl}" alt="${window.escapeHtml(img.name)}" class="file-item-thumb">
            <div style="min-width:0;">
              <div class="file-item-name">${window.escapeHtml(img.name)}</div>
              <div class="file-item-meta">${window.formatBytes(img.size)}</div>
            </div>
          </div>
          <div class="file-item-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-mv="up" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="Move image up">↑</button>
            <button type="button" class="btn btn-secondary btn-sm" data-mv="down" data-i="${i}" ${i === images.length - 1 ? "disabled" : ""} aria-label="Move image down">↓</button>
            <button type="button" class="btn btn-danger btn-sm" data-rm="${i}" aria-label="Remove image">✕</button>
          </div>
        </div>
      `).join("");

      listEl.querySelectorAll("[data-mv]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = parseInt(btn.getAttribute("data-i"), 10);
          const j = i + (btn.getAttribute("data-mv") === "up" ? -1 : 1);
          if (j >= 0 && j < images.length) {
            [images[i], images[j]] = [images[j], images[i]];
            renderList();
          }
        });
      });

      listEl.querySelectorAll("[data-rm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-rm"), 10);
          if (images[idx]?.dataUrl) URL.revokeObjectURL(images[idx].dataUrl);
          images.splice(idx, 1);
          renderList();
        });
      });
    }

    function fileToPngBytes(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext("2d");
            ctx.drawImage(img, 0, 0);
            c.toBlob(async (blob) => {
              if (!blob) return reject(new Error(`Failed to convert "${file.name}" to PNG.`));
              try {
                const bytes = await blob.arrayBuffer();
                resolve({ bytes, width: img.naturalWidth, height: img.naturalHeight });
              } catch (err) {
                reject(err);
              }
            }, "image/png");
          };
          img.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
          img.src = reader.result;
        };
        reader.onerror = () => reject(new Error(`Could not read "${file.name}".`));
        reader.readAsDataURL(file);
      });
    }

    window.initDropzone(dropzone, fileInput, (files) => {
      files.forEach((f) => {
        if (!f.type.startsWith("image/")) return;
        const url = URL.createObjectURL(f);
        images.push({ file: f, name: f.name, size: f.size, dataUrl: url });
      });
      renderList();
      if (images.length > 0) window.showToast(`${images.length} image(s) queued.`, "success");
    });

    convertBtn?.addEventListener("click", async () => {
      if (!images.length || !window.PDFLib) return;
      convertBtn.disabled = true;
      statusEl.innerHTML = '<span class="spinner"></span> Building PDF from images...';
      try {
        const doc = await window.PDFLib.PDFDocument.create();
        const margin = parseInt(marginSel.value, 10) || 0;
        const sizes = { a4: [595.28, 841.89], letter: [612, 792] };

        for (const item of images) {
          let embedded;
          try {
            if (item.file.type === "image/jpeg") {
              embedded = await doc.embedJpg(await item.file.arrayBuffer());
            } else if (item.file.type === "image/png") {
              embedded = await doc.embedPng(await item.file.arrayBuffer());
            } else {
              const converted = await fileToPngBytes(item.file);
              embedded = await doc.embedPng(converted.bytes);
            }
          } catch (_) {
            // Fallback for misnamed files or non-standard encoding (e.g., WebP renamed .jpg)
            const converted = await fileToPngBytes(item.file);
            embedded = await doc.embedPng(converted.bytes);
          }

          let pw, ph;
          if (pageSizeSel.value === "fit") {
            pw = embedded.width + margin * 2;
            ph = embedded.height + margin * 2;
          } else {
            const [baseW, baseH] = sizes[pageSizeSel.value] || sizes.a4;
            const isLandscape =
              orientSel.value === "landscape" ||
              (orientSel.value === "auto" && embedded.width > embedded.height);
            pw = isLandscape ? baseH : baseW;
            ph = isLandscape ? baseW : baseH;
          }

          const page = doc.addPage([pw, ph]);
          const maxW = pw - margin * 2;
          const maxH = ph - margin * 2;
          const ratio = Math.min(maxW / embedded.width, maxH / embedded.height);
          const drawW = embedded.width * ratio;
          const drawH = embedded.height * ratio;
          page.drawImage(embedded, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH
          });
        }

        const pdfBytes = await doc.save();
        window.downloadBlob(new Blob([pdfBytes], { type: "application/pdf" }), "images-to-pdf.pdf");
        statusEl.textContent = `Done! Created PDF with ${images.length} page(s).`;
        window.showToast("PDF downloaded!", "success");
      } catch (err) {
        statusEl.textContent = `Error: ${err.message}`;
        window.showToast("Failed to convert images to PDF.", "error");
      } finally {
        convertBtn.disabled = images.length === 0;
      }
    });

    clearBtn?.addEventListener("click", () => {
      images.forEach((i) => URL.revokeObjectURL(i.dataUrl));
      images = [];
      statusEl.textContent = "";
      renderList();
    });
  }

  /* =========================================================
     25. PDF Page Numbering Tool
     ========================================================= */
  if (toolId === "pdf-page-numbering") {
    const dropzone = document.getElementById("pnDropzone");
    const fileInput = document.getElementById("pnFile");
    const workspace = document.getElementById("pnWorkspace");
    const infoEl = document.getElementById("pnInfo");
    const posSel = document.getElementById("pnPosition");
    const formatSel = document.getElementById("pnFormat");
    const fontSizeInput = document.getElementById("pnFontSize");
    const startNumInput = document.getElementById("pnStartNum");
    const marginInput = document.getElementById("pnMargin");
    const skipFirstChk = document.getElementById("pnSkipFirst");
    const applyBtn = document.getElementById("pnApplyBtn");
    const statusEl = document.getElementById("pnStatus");

    let currentBuf = null;
    let fileName = "document";

    window.initDropzone(dropzone, fileInput, async (files) => {
      const file = files[0];
      if (!file) return;
      if (!window.PDFLib) return window.showToast("PDF library failed to load.", "error");
      try {
        currentBuf = await file.arrayBuffer();
        const doc = await window.PDFLib.PDFDocument.load(currentBuf);
        fileName = file.name.replace(/\.pdf$/i, "");
        infoEl.textContent = `${file.name} — ${doc.getPageCount()} pages (${window.formatBytes(file.size)})`;
        workspace.style.display = "block";
        statusEl.textContent = "";
        window.showToast("PDF loaded!", "success");
      } catch (_) {
        window.showToast("Could not open this PDF.", "error");
      }
    });

    applyBtn?.addEventListener("click", async () => {
      if (!currentBuf || !window.PDFLib) return;
      applyBtn.disabled = true;
      statusEl.innerHTML = '<span class="spinner"></span> Adding page numbers...';
      try {
        const doc = await window.PDFLib.PDFDocument.load(currentBuf);
        const font = await doc.embedFont(window.PDFLib.StandardFonts.Helvetica);
        const pages = doc.getPages();
        const total = pages.length;
        const size = Math.max(6, Math.min(48, parseInt(fontSizeInput.value, 10) || 11));
        const parsedStart = parseInt(startNumInput.value, 10);
        const startNum = Number.isNaN(parsedStart) ? 1 : parsedStart;
        const margin = Math.max(8, parseInt(marginInput.value, 10) || 24);
        const pos = posSel.value;
        const skipFirst = skipFirstChk.checked;
        const numberedCount = skipFirst ? Math.max(1, total - 1) : total;

        pages.forEach((page, idx) => {
          if (skipFirst && idx === 0) return;
          const seqIdx = skipFirst ? idx - 1 : idx;
          const displayNum = startNum + seqIdx;
          const displayTotal = startNum + numberedCount - 1;
          let label = String(displayNum);
          if (formatSel.value === "of") label = `Page ${displayNum} of ${displayTotal}`;
          else if (formatSel.value === "dash") label = `- ${displayNum} -`;
          else if (formatSel.value === "slash") label = `${displayNum} / ${displayTotal}`;

          const { width, height } = page.getSize();
          const rotation = ((page.getRotation().angle || 0) % 360 + 360) % 360;
          const textW = font.widthOfTextAtSize(label, size);
          const isTop = pos.startsWith("top");
          const isLeft = pos.endsWith("left");
          const isRight = pos.endsWith("right");

          // Map visual position cleanly when pages carry PDF rotation flags
          let x = isLeft ? margin : isRight ? width - textW - margin : (width - textW) / 2;
          let y = isTop ? height - margin - size : margin;
          let rotate = window.PDFLib.degrees(0);
          if (rotation === 90) {
            rotate = window.PDFLib.degrees(90);
            x = isTop ? margin + size : width - margin;
            y = isLeft ? margin : isRight ? height - textW - margin : (height - textW) / 2;
          } else if (rotation === 180) {
            rotate = window.PDFLib.degrees(180);
            x = isLeft ? width - margin : isRight ? margin + textW : (width + textW) / 2;
            y = isTop ? margin + size : height - margin;
          } else if (rotation === 270) {
            rotate = window.PDFLib.degrees(270);
            x = isTop ? width - margin - size : margin;
            y = isLeft ? height - margin : isRight ? margin + textW : (height + textW) / 2;
          }

          page.drawText(label, {
            x,
            y,
            size,
            font,
            rotate,
            color: window.PDFLib.rgb(0.22, 0.25, 0.32)
          });
        });

        const bytes = await doc.save();
        window.downloadBlob(new Blob([bytes], { type: "application/pdf" }), `${fileName}-numbered.pdf`);
        statusEl.textContent = `Success! Added page numbers to ${numberedCount} page(s).`;
        window.showToast("Numbered PDF downloaded!", "success");
      } catch (err) {
        statusEl.textContent = `Error: ${err.message}`;
        window.showToast("Failed to number PDF pages.", "error");
      } finally {
        applyBtn.disabled = false;
      }
    });
  }
});
