export const PDF_MIME_TYPE = 'application/pdf';

export const isPdfFile = (content) => {
    if (!content) return false;
    if (content.mimeType === PDF_MIME_TYPE) return true;
    return typeof content.fileName === 'string' && content.fileName.toLowerCase().endsWith('.pdf');
};

export default isPdfFile;
