/**
 * Browser-side image resizing before upload (~1024px max dimension)
 * plus a compact thumbnail data URL for localStorage persistence.
 */

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read this image file. Please try a JPG, PNG, or WebP photo.'));
    };
    img.src = objectUrl;
  });
}

function drawResizedCanvas(img, maxDim) {
  let { naturalWidth: width, naturalHeight: height } = img;
  if (width > maxDim || height > maxDim) {
    if (width >= height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  return { canvas, width, height };
}

export async function prepareClothingImage(file, maxUploadDim = 1024) {
  const img = await loadImageFromFile(file);

  // 1. Upload version (~1024px max dimension, JPEG 0.85)
  const { canvas: uploadCanvas, width, height } = drawResizedCanvas(img, maxUploadDim);
  const uploadBlob = await new Promise((resolve, reject) => {
    uploadCanvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to compress image for upload.'));
          return;
        }
        resolve(blob);
      },
      'image/jpeg',
      0.85
    );
  });

  // 2. Compact thumbnail for localStorage (480px max, JPEG 0.78)
  const { canvas: thumbCanvas } = drawResizedCanvas(img, 480);
  const thumbnailDataUrl = thumbCanvas.toDataURL('image/jpeg', 0.78);

  const safeBaseName = (file.name || 'garment').replace(/\.[^/.]+$/, '');
  return {
    uploadBlob,
    uploadFilename: `${safeBaseName}.jpg`,
    thumbnailDataUrl,
    dimensions: { width, height },
  };
}
