import { TestBed } from '@angular/core/testing';

import { MAX_IMAGE_BYTES, StorageService } from './storage.service';

// Las pruebas no suben archivos reales: se simulan las funciones de firebase/storage.
const storage = vi.hoisted(() => ({
  instance: { bucket: 'demo' },
  getStorage: vi.fn(),
  ref: vi.fn((_storage: unknown, path: string) => ({ fullPath: path })),
  uploadBytes: vi.fn(),
  getDownloadURL: vi.fn(),
}));

vi.mock('firebase/app', () => ({ initializeApp: () => ({}) }));

vi.mock('firebase/auth', () => ({ getAuth: () => ({}) }));

vi.mock('firebase/firestore', () => ({ getFirestore: () => ({}) }));

vi.mock('firebase/storage', () => ({
  getStorage: storage.getStorage,
  ref: storage.ref,
  uploadBytes: storage.uploadBytes,
  getDownloadURL: storage.getDownloadURL,
}));

function image(type: string, size = 1024): Blob {
  return new Blob([new Uint8Array(size)], { type });
}

describe('StorageService: uploadImage', () => {
  let service: StorageService;

  beforeEach(() => {
    vi.clearAllMocks();
    storage.getStorage.mockReturnValue(storage.instance);
    storage.uploadBytes.mockImplementation(async (reference: unknown) => ({ ref: reference }));
    storage.getDownloadURL.mockResolvedValue('https://storage.test/foto.jpg');
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('11111111-2222-3333-4444-555555555555');

    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('sube la foto a orders/{uid}/{id}.jpg con su tipo de contenido', async () => {
    const photo = image('image/jpeg');

    await service.uploadImage(photo, 'uid-1');

    expect(storage.ref).toHaveBeenCalledWith(storage.instance, 'orders/uid-1/11111111-2222-3333-4444-555555555555.jpg');
    expect(storage.uploadBytes).toHaveBeenCalledWith(
      { fullPath: 'orders/uid-1/11111111-2222-3333-4444-555555555555.jpg' },
      photo,
      { contentType: 'image/jpeg' },
    );
  });

  it('devuelve la URL de descarga del archivo subido', async () => {
    const url = await service.uploadImage(image('image/png'), 'uid-1');

    expect(url).toBe('https://storage.test/foto.jpg');
    expect(storage.getDownloadURL).toHaveBeenCalledWith({
      fullPath: 'orders/uid-1/11111111-2222-3333-4444-555555555555.png',
    });
  });

  it('acepta una foto justo en el limite de 5 MB', async () => {
    await expect(service.uploadImage(image('image/webp', MAX_IMAGE_BYTES), 'uid-1')).resolves.toBeTruthy();
  });

  it('rechaza una foto de mas de 5 MB sin subirla', async () => {
    await expect(service.uploadImage(image('image/jpeg', MAX_IMAGE_BYTES + 1), 'uid-1')).rejects.toThrow(
      'IMAGE_TOO_LARGE',
    );
    expect(storage.uploadBytes).not.toHaveBeenCalled();
  });

  it('rechaza archivos que no son JPG, PNG o WEBP', async () => {
    await expect(service.uploadImage(image('application/pdf'), 'uid-1')).rejects.toThrow('INVALID_IMAGE');
    await expect(service.uploadImage(image('image/gif'), 'uid-1')).rejects.toThrow('INVALID_IMAGE');
    expect(storage.uploadBytes).not.toHaveBeenCalled();
  });

  it('rechaza un archivo vacio', async () => {
    await expect(service.uploadImage(image('image/jpeg', 0), 'uid-1')).rejects.toThrow('INVALID_IMAGE');
  });

  it('propaga el error de Storage si las reglas niegan la subida', async () => {
    const denied = Object.assign(new Error('denied'), { code: 'storage/unauthorized' });
    storage.uploadBytes.mockRejectedValueOnce(denied);

    await expect(service.uploadImage(image('image/jpeg'), 'uid-1')).rejects.toBe(denied);
    expect(storage.getDownloadURL).not.toHaveBeenCalled();
  });
});
