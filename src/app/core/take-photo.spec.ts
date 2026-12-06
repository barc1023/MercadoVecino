import type { ToastController } from '@ionic/angular';

import { takePhoto } from './take-photo';

// La cámara de Capacitor se reemplaza por un doble: las pruebas no abren el
// selector de fotos del dispositivo.
const camera = vi.hoisted(() => ({ getPhoto: vi.fn() }));

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: camera.getPhoto },
  CameraResultType: { Uri: 'uri', DataUrl: 'dataUrl', Base64: 'base64' },
  CameraSource: { Prompt: 'prompt', Camera: 'camera', Photos: 'photos' },
}));

function toastDouble() {
  const created: { message?: string; color?: string }[] = [];
  const toastController = {
    create: vi.fn(async (options: { message: string; color: string }) => {
      created.push(options);
      return { present: vi.fn(async () => undefined) };
    }),
  } as unknown as ToastController;
  return { toastController, created };
}

describe('takePhoto', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('devuelve la foto como Blob pidiendo cámara o galería', async () => {
    camera.getPhoto.mockResolvedValue({ webPath: 'blob:foto', format: 'jpeg', saved: false });
    const fetchMock = vi.fn(async () => new Response(new Blob(['foto'])));
    vi.stubGlobal('fetch', fetchMock);
    const { toastController, created } = toastDouble();

    const blob = await takePhoto(toastController);

    expect(camera.getPhoto).toHaveBeenCalledWith({
      quality: 70,
      width: 1024,
      resultType: 'uri',
      source: 'prompt',
    });
    expect(fetchMock).toHaveBeenCalledWith('blob:foto');
    expect(blob).toBeInstanceOf(Blob);
    expect(created).toHaveLength(0);
  });

  it('avisa con toast y devuelve null cuando el usuario cancela', async () => {
    camera.getPhoto.mockRejectedValue(new Error('User cancelled photos app'));
    const { toastController, created } = toastDouble();

    await expect(takePhoto(toastController)).resolves.toBeNull();
    expect(created[0]?.message).toContain('No se agregó la foto');
  });

  it('avisa con toast y devuelve null cuando niega el permiso', async () => {
    camera.getPhoto.mockRejectedValue(new Error('Permission denied'));
    const { toastController, created } = toastDouble();

    await expect(takePhoto(toastController)).resolves.toBeNull();
    expect(created[0]?.message).toContain('permiso de cámara');
  });

  it('devuelve null si la foto no trae webPath', async () => {
    camera.getPhoto.mockResolvedValue({ format: 'jpeg', saved: false });
    const { toastController, created } = toastDouble();

    await expect(takePhoto(toastController)).resolves.toBeNull();
    expect(created).toHaveLength(1);
  });

  it('devuelve null si no se puede leer el archivo', async () => {
    camera.getPhoto.mockResolvedValue({ webPath: 'blob:foto', format: 'jpeg', saved: false });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 500 })),
    );
    const { toastController, created } = toastDouble();

    await expect(takePhoto(toastController)).resolves.toBeNull();
    expect(created[0]?.message).toContain('No se pudo leer la foto');
  });
});
