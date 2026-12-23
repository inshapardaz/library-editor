// Runs PDF download/extraction and page split/upload off the main thread, so
// the job keeps making progress while the browser tab/window is unfocused or
// backgrounded (the main thread is throttled in that state, this worker isn't).
import * as pdfjsLib from "pdfjs-dist";
import * as pdfWorker from "pdfjs-dist/build/pdf.worker";

// Importing the worker module registers globalThis.pdfjsWorker, which makes
// pdf.js skip spawning its own (nested, DOM-dependent) worker and instead run
// its parsing/rendering inline on whichever thread loaded it - here, this
// worker, rather than the main thread.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const blobToDataURL = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
});

const dataURLToBlob = (dataURI) => {
    const [header, base64] = dataURI.split(",");
    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/png";
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
};

// ------------------ auth (401) refresh handshake with the main thread -----
let refreshPromise = null;
let refreshResolve = null;

const requestRefresh = () => {
    if (!refreshPromise) {
        refreshPromise = new Promise((resolve) => { refreshResolve = resolve; });
        postMessage({ type: "need-refresh" });
    }
    return refreshPromise;
};

const fetchWithAuth = async (url, options = {}) => {
    let response = await fetch(url, { ...options, credentials: "include" });
    if (response.status === 401) {
        const refreshed = await requestRefresh();
        if (!refreshed) {
            throw new Error("Unauthorized");
        }
        response = await fetch(url, { ...options, credentials: "include" });
    }
    return response;
};

// ------------------ download -----------------------------------------
const downloadFile = async (url, onProgress) => {
    const response = await fetchWithAuth(url, { method: "GET" });
    if (!response.ok) {
        throw new Error(`Failed to download file (${response.status})`);
    }

    const total = Number(response.headers.get("content-length")) || 0;
    const reader = response.body.getReader();
    const chunks = [];
    let loaded = 0;

    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        loaded += value.length;
        onProgress({ loaded, total });
    }

    return new Blob(chunks).arrayBuffer();
};

// Minimal canvas/filter factories that don't rely on `document`, which
// doesn't exist in a worker - pdf.js's own defaults do and would throw.
const canvasFactory = {
    create(width, height) {
        if (width <= 0 || height <= 0) {
            throw new Error("Invalid canvas size");
        }
        const canvas = new OffscreenCanvas(width, height);
        return { canvas, context: canvas.getContext("2d") };
    },
    reset(canvasAndContext, width, height) {
        if (width <= 0 || height <= 0) {
            throw new Error("Invalid canvas size");
        }
        canvasAndContext.canvas.width = width;
        canvasAndContext.canvas.height = height;
    },
    destroy(canvasAndContext) {
        canvasAndContext.canvas.width = 0;
        canvasAndContext.canvas.height = 0;
        canvasAndContext.canvas = null;
        canvasAndContext.context = null;
    },
};

const filterFactory = {
    addFilter: () => "none",
    addHCMFilter: () => "none",
    addHighlightHCMFilter: () => "none",
    destroy: () => { },
};

// ------------------ pdf page extraction --------------------------------
const extractPages = async (arrayBuffer, onProgress) => {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer, canvasFactory, filterFactory }).promise;
    const images = [];

    onProgress({ loaded: 0, total: pdf.numPages });

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = new OffscreenCanvas(viewport.width, viewport.height);
        const ctx = canvas.getContext("2d");

        await page.render({ canvasContext: ctx, viewport }).promise;

        const blob = await canvas.convertToBlob({ type: "image/png" });
        const dataUrl = await blobToDataURL(blob);

        images.push({
            index: i - 1,
            data: dataUrl,
            selected: true,
            split: false,
            splitValue: null,
            splitValueBottom: null,
            crop: false,
            cropValue: { top: 0, left: 0, right: 0, bottom: 0 },
        });

        onProgress({ loaded: i, total: pdf.numPages });
    }

    return images;
};

// ------------------ crop / split -------------------------------------------
// Draws a (possibly non-rectangular) region of `bitmap` into a plain
// rectangular canvas of the given size: the canvas is filled white first, the
// polygon is clipped, then the bitmap is drawn - so any part of the
// rectangle outside the polygon (e.g. the wedge left over by a slanted split
// line) stays white instead of showing stretched or missing image data.
const drawPolygonRegion = async (bitmap, canvasWidth, canvasHeight, originX, originY, polygon) => {
    canvasWidth = Math.max(1, Math.round(canvasWidth));
    canvasHeight = Math.max(1, Math.round(canvasHeight));
    const canvas = new OffscreenCanvas(canvasWidth, canvasHeight);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.save();
    ctx.beginPath();
    polygon.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(bitmap, -originX, -originY);
    ctx.restore();
    return canvas.convertToBlob();
};

// Renders one extracted page to one or two output blobs: applies the crop
// rectangle (if enabled), then - if splitting - cuts along the line from
// (splitValue%, top) to (splitValueBottom%, bottom), which is only vertical
// when both values match; the two halves are padded back out to rectangles
// with white fill, since a slanted cut otherwise leaves a non-rectangular edge.
const renderPage = async ({ data, split, splitValue, splitValueBottom, crop, cropValue }, rtl) => {
    const bitmap = await createImageBitmap(dataURLToBlob(data));
    const fullW = bitmap.width;
    const fullH = bitmap.height;

    const c = crop ? (cropValue || {}) : {};
    const cropLeft = ((c.left || 0) / 100) * fullW;
    const cropRight = ((c.right || 0) / 100) * fullW;
    const cropTop = ((c.top || 0) / 100) * fullH;
    const cropBottom = ((c.bottom || 0) / 100) * fullH;
    const originX = cropLeft;
    const originY = cropTop;
    const W = Math.max(1, fullW - cropLeft - cropRight);
    const H = Math.max(1, fullH - cropTop - cropBottom);

    if (!split) {
        const blob = await drawPolygonRegion(bitmap, W, H, originX, originY, [[0, 0], [W, 0], [W, H], [0, H]]);
        return [blob];
    }

    let topPct = splitValue ?? 50;
    let bottomPct = splitValueBottom ?? topPct;
    if (rtl) {
        topPct = 100 - topPct;
        bottomPct = 100 - bottomPct;
    }
    const topX = (topPct / 100) * W;
    const bottomX = (bottomPct / 100) * W;
    const maxX = Math.max(topX, bottomX);
    const minX = Math.min(topX, bottomX);

    const leftBlob = await drawPolygonRegion(bitmap, maxX, H, originX, originY,
        [[0, 0], [topX, 0], [bottomX, H], [0, H]]);
    const rightBlob = await drawPolygonRegion(bitmap, W - minX, H, originX + minX, originY,
        [[topX - minX, 0], [W - minX, 0], [W - minX, H], [bottomX - minX, H]]);

    let pieces = [leftBlob, rightBlob];
    if (rtl) {
        pieces = pieces.reverse();
    }
    return pieces;
};

// ------------------ save / upload ----------------------------------------
const savePages = async ({ images, saveUrl, isRtl }, onProgress) => {
    const blobs = [];
    for (const image of images) {
        const pieces = await renderPage(image, isRtl);
        blobs.push(...pieces);
    }

    const chunkSize = 10;
    onProgress({ loaded: 0, total: blobs.length });

    for (let i = 0; i < blobs.length; i += chunkSize) {
        const chunk = blobs.slice(i, i + chunkSize);
        const formData = new FormData();
        chunk.forEach((blob, index) => formData.append(index, blob, `${index}.jpg`));

        const response = await fetchWithAuth(saveUrl, { method: "POST", body: formData });
        if (!response.ok) {
            throw new Error(`Failed to save pages (${response.status})`);
        }

        onProgress({ loaded: Math.min(i + chunkSize, blobs.length), total: blobs.length });
    }
};

// ------------------ message dispatch ---------------------------------------
self.onmessage = async (event) => {
    const msg = event.data;

    if (msg.type === "refresh-result") {
        if (refreshResolve) {
            refreshResolve(msg.ok);
            refreshResolve = null;
            refreshPromise = null;
        }
        return;
    }

    const onProgress = (phase) => (p) => postMessage({ type: "progress", requestId: msg.requestId, phase, ...p });

    try {
        if (msg.type === "extract") {
            const arrayBuffer = await downloadFile(msg.url, onProgress("downloadingFile"));
            const images = await extractPages(arrayBuffer, onProgress("loadingPages"));
            postMessage({ type: "extract-complete", requestId: msg.requestId, images });
        } else if (msg.type === "save") {
            await savePages(msg, onProgress("savingPages"));
            postMessage({ type: "save-complete", requestId: msg.requestId });
        }
    } catch (e) {
        postMessage({ type: "error", requestId: msg.requestId, message: e?.message ?? String(e) });
    }
};
