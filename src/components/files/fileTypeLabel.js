const EPUB_MIME_TYPE = 'application/epub+zip';

export const getFileTypeLabel = (mimeType) => {
    switch (mimeType) {
        case 'application/pdf':
            return 'PDF';
        case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        case 'application/msword':
            return 'Word';
        case EPUB_MIME_TYPE:
            return 'EPUB';
        default:
            return 'File';
    }
};

export default getFileTypeLabel;
