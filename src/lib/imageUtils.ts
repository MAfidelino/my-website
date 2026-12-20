/**
 * Compresses an uploaded image file client-side to a crisp JPEG data URL
 * bounded safely under Firestore's 1MB document limit.
 */
export async function compressImageToDataUrl(
  file: File,
  maxDimension = 960,
  maxChars = 540000
): Promise<{ dataUrl: string; name: string }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please upload a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image must be smaller than 15 MB before compression.');
  }

  const rawUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Could not decode the selected image file.'));
    el.src = rawUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  let width = Math.max(1, Math.round(img.width * scale));
  let height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Image compression is not supported in this browser.');
  }

  const qualities = [0.82, 0.72, 0.62, 0.5];
  let result = '';

  for (let pass = 0; pass < 3; pass++) {
    canvas.width = width;
    canvas.height = height;
    ctx.fillStyle = '#050506';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    for (const quality of qualities) {
      result = canvas.toDataURL('image/jpeg', quality);
      if (result.length <= maxChars) {
        return { dataUrl: result, name: file.name.slice(0, 140) };
      }
    }

    width = Math.max(240, Math.round(width * 0.75));
    height = Math.max(240, Math.round(height * 0.75));
  }

  throw new Error('Image is still too large after compression. Please choose a smaller photo.');
}
