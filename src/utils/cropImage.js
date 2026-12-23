// Loads an image element from a URL (object URL, data URL or remote src).
const createImage = (url) =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener('load', () => resolve(image));
        image.addEventListener('error', (error) => reject(error));
        // The API uses cookie-based auth, so a cross-origin image needs the
        // cookie sent with the CORS request, not an anonymous (no-credentials) one.
        if (!url.startsWith('blob:') && !url.startsWith('data:')) {
            image.crossOrigin = 'use-credentials';
        }
        image.src = url;
    });

// Draws the cropped pixel region of `imageSrc` onto a canvas and resolves a Blob.
// `fileName` is attached to the blob (as both `.name` and `.fileName`) since the
// upload mutations build FormData from it and expect a File-like filename.
export const getCroppedImage = async (imageSrc, pixelCrop, fileName = 'image.jpg') => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
    );

    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                reject(new Error('Failed to crop image'));
                return;
            }
            blob.name = fileName;
            blob.fileName = fileName;
            resolve(blob);
        }, 'image/jpeg', 0.92);
    });
};
