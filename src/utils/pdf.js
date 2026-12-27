import * as pdfjsLib from "pdfjs-dist";
// Referenced as a URL, not imported as code: importing the worker module
// directly (as bookFileProcessor.worker.js deliberately does, inside its own
// worker thread) runs its top-level code on whatever thread loads it, which
// self-registers `globalThis.pdfjsWorker`. On the main thread that global is
// shared with any other pdfjs-dist copy also running there (e.g. qari's own,
// used by its <Reader> for PDFs) - pdf.js checks that global before spawning
// a real worker and, if set, reuses it in-process instead, which breaks when
// the two copies are different versions ("API version X does not match
// Worker version Y").
import pdfWorkerSrc from "pdfjs-dist/build/pdf.worker.min.js?url";

// Setting worker path to worker bundle.
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

export { pdfjsLib };
