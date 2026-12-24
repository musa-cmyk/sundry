import { InitialValuesType } from './types';
import { parseColorToRgb } from '@utils/color';

export async function changeOpacity(
  file: File,
  options: InitialValuesType
): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not supported'));
          return;
        }
        // JPG tidak bisa tembus pandang, jadi hasil yang transparan disimpan sebagai PNG.
        const tembus = options.backgroundMode !== 'color' && file.type !== 'image/webp';
        const jenis = tembus ? 'image/png' : file.type;
        canvas.width = img.width;
        canvas.height = img.height;

        if (options.mode === 'solid') {
          applySolidOpacity(ctx, img, options);
        } else {
          applyGradientOpacity(ctx, img, options);
        }

        canvas.toBlob((blob) => {
          if (blob) {
            const newFile = new File(
              [blob],
              tembus ? file.name.replace(/\.[^/.]+$/, '') + '.png' : file.name,
              { type: jenis }
            );
            resolve(newFile);
          } else {
            reject(new Error('Failed to generate image blob'));
          }
        }, jenis);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

const kuat = (o: InitialValuesType) =>
  o.backgroundMode === 'color' ? o.opacity : 1 - o.opacity;

function getGradientRgbTriplet(options: InitialValuesType): string {
  if (options.backgroundMode === 'color' && options.backgroundColor) {
    const { r, g, b } = parseColorToRgb(options.backgroundColor);
    return `${r},${g},${b}`;
  }
  return '255,255,255'; // fallback: white
}

function applySolidOpacity(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  options: InitialValuesType
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  if (options.backgroundMode === 'color' && options.backgroundColor) {
    ctx.fillStyle = options.backgroundColor;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  ctx.globalAlpha = options.opacity;
  ctx.drawImage(img, 0, 0);
  ctx.globalAlpha = 1.0;
}

function applyGradientOpacity(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  options: InitialValuesType
) {
  const { areaLeft, areaTop, areaWidth, areaHeight } = options;

  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.drawImage(img, 0, 0);

  const gradient =
    options.gradientType === 'linear'
      ? createLinearGradient(ctx, options)
      : createRadialGradient(ctx, options);

  ctx.fillStyle = gradient;
  // Tanpa warna latar, gradasi menghapus gambarnya, bukan menimpanya dengan putih.
  if (options.backgroundMode !== 'color')
    ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(areaLeft, areaTop, areaWidth, areaHeight);
  ctx.globalCompositeOperation = 'source-over';
}

function createLinearGradient(
  ctx: CanvasRenderingContext2D,
  options: InitialValuesType
) {
  const { areaLeft, areaTop, areaWidth } = options;
  const rgb = getGradientRgbTriplet(options);
  const gradient = ctx.createLinearGradient(
    areaLeft,
    areaTop,
    areaLeft + areaWidth,
    areaTop
  );
  gradient.addColorStop(0, `rgba(${rgb},${kuat(options)})`);
  gradient.addColorStop(1, `rgba(${rgb},0)`);
  return gradient;
}

function createRadialGradient(
  ctx: CanvasRenderingContext2D,
  options: InitialValuesType
) {
  const { areaLeft, areaTop, areaWidth, areaHeight } = options;
  const centerX = areaLeft + areaWidth / 2;
  const centerY = areaTop + areaHeight / 2;
  const radius = Math.min(areaWidth, areaHeight) / 2;
  const rgb = getGradientRgbTriplet(options);

  const gradient = ctx.createRadialGradient(
    centerX,
    centerY,
    0,
    centerX,
    centerY,
    radius
  );

  if (options.gradientDirection === 'inside-out') {
    gradient.addColorStop(0, `rgba(${rgb},${kuat(options)})`);
    gradient.addColorStop(1, `rgba(${rgb},0)`);
  } else {
    gradient.addColorStop(0, `rgba(${rgb},0)`);
    gradient.addColorStop(1, `rgba(${rgb},${kuat(options)})`);
  }

  return gradient;
}
