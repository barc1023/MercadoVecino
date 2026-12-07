const MAX_BYTES = 250 * 1024;
const SIDES = [800, 600];
const MIN_QUALITY = 3;
const MAX_QUALITY = 7;

// Comprime la foto del pedido a un JPEG en data URL de máximo ~250 KB. El
// proyecto está en el plan Spark, sin Cloud Storage: la imagen viaja dentro
// del documento del pedido (Firestore aguanta 1 MiB por documento), así que
// hay que dejarla chica antes de guardarla.
export async function compressImage(source: Blob | string): Promise<string> {
  const image = await loadImage(source);
  for (const side of SIDES) {
    const canvas = drawScaled(image, side);
    for (let quality = MAX_QUALITY; quality >= MIN_QUALITY; quality--) {
      const jpeg = await toJpeg(canvas, quality / 10);
      if (jpeg.size <= MAX_BYTES) return toDataUrl(jpeg);
    }
  }
  throw new Error('IMAGE_TOO_LARGE');
}

function loadImage(source: Blob | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const isBlob = typeof source !== 'string';
    const url = isBlob ? URL.createObjectURL(source) : source;
    const image = new Image();
    image.onload = () => {
      if (isBlob) URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      if (isBlob) URL.revokeObjectURL(url);
      reject(new Error('IMAGE_UNREADABLE'));
    };
    image.src = url;
  });
}

function drawScaled(image: HTMLImageElement, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('IMAGE_UNREADABLE');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('IMAGE_UNREADABLE'))), 'image/jpeg', quality),
  );
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('IMAGE_UNREADABLE'));
    reader.readAsDataURL(blob);
  });
}
