export const EPUB_MIME_TYPE = 'application/epub+zip';

export const isEpubFile = (content) => {
    if (!content) return false;
    if (content.mimeType === EPUB_MIME_TYPE) return true;
    return typeof content.fileName === 'string' && content.fileName.toLowerCase().endsWith('.epub');
};

export default isEpubFile;
