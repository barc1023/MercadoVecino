import { compressImage } from './compress-image';

// jsdom no implementa canvas ni carga de imágenes: se reemplazan por dobles de
// prueba que simulan una imagen de 1600x1200 y un encoder JPEG de tamaño fijo.
type ToBlobFn = (cb: (b: Blob | null) => void, type: string, q: number) => void;

let drawImage: ReturnType<typeof vi.fn>;
let toBlob: ReturnType<typeof vi.fn<ToBlobFn>>;
let lastCanvas: { width: number; height: number };

function fakeImage(width: number, height: number) {
  return class {
    naturalWidth = width;
    naturalHeight = height;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_value: string) {
      queueMicrotask(() => this.onload?.());
    }
  };
}

function jpegOf(bytes: number): Blob {
  return new Blob([new Uint8Array(bytes)], { type: 'image/jpeg' });
}

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:mock');
  URL.revokeObjectURL = vi.fn();
  drawImage = vi.fn();
  toBlob = vi.fn((_cb: (b: Blob) => void, _type: string, _q: number) => undefined);
  vi.stubGlobal('Image', fakeImage(1600, 1200));
  const realCreateElement = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    if (tag === 'canvas') {
      lastCanvas = { width: 0, height: 0 };
      return {
        get width() {
          return lastCanvas.width;
        },
        set width(value: number) {
          lastCanvas.width = value;
        },
        get height() {
          return lastCanvas.height;
        },
        set height(value: number) {
          lastCanvas.height = value;
        },
        getContext: () => ({ drawImage }),
        toBlob: (cb: (b: Blob | null) => void, type: string, q: number) => toBlob(cb, type, q),
      } as unknown as HTMLCanvasElement;
    }
    return realCreateElement(tag);
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('compressImage', () => {
  it('devuelve la foto como data URL JPEG', async () => {
    toBlob.mockImplementation((cb: (b: Blob) => void) => cb(jpegOf(100 * 1024)));

    const result = await compressImage(new Blob(['foto']));

    expect(result).toMatch(/^data:image\/jpeg;base64,/);
  });

  it('reduce el lado mayor a 800 px manteniendo la proporción', async () => {
    toBlob.mockImplementation((cb: (b: Blob) => void) => cb(jpegOf(100 * 1024)));

    await compressImage(new Blob(['foto']));

    expect(lastCanvas.width).toBe(800);
    expect(lastCanvas.height).toBe(600);
    expect(drawImage).toHaveBeenCalled();
  });

  it('baja la calidad de a 0.1 cuando el JPEG pasa de 250 KB', async () => {
    const qualities: number[] = [];
    toBlob.mockImplementation((cb: (b: Blob) => void, _t: string, q: number) => {
      qualities.push(q);
      cb(jpegOf(q >= 0.7 ? 300 * 1024 : 100 * 1024));
    });

    const result = await compressImage(new Blob(['foto']));

    expect(qualities).toEqual([0.7, 0.6]);
    expect(result).toMatch(/^data:image\/jpeg;base64,/);
  });

  it('reintenta a 600 px si ni a calidad 0.3 baja de 250 KB', async () => {
    const sizes: number[] = [];
    toBlob.mockImplementation((cb: (b: Blob) => void) => {
      sizes.push(lastCanvas.width);
      cb(jpegOf(lastCanvas.width === 800 ? 300 * 1024 : 100 * 1024));
    });

    await compressImage(new Blob(['foto']));

    // 5 intentos a 800 px (0.7 a 0.3) y el primero a 600 px ya alcanza.
    expect(sizes).toEqual([800, 800, 800, 800, 800, 600]);
  });

  it('lanza IMAGE_TOO_LARGE si ni a 600 px la foto cabe en 250 KB', async () => {
    toBlob.mockImplementation((cb: (b: Blob) => void) => cb(jpegOf(300 * 1024)));

    await expect(compressImage(new Blob(['foto']))).rejects.toThrow('IMAGE_TOO_LARGE');
  });
});
