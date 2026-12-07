import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ToastController } from '@ionic/angular';

import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

import { OrdersFormPage } from './orders-form.page';

const session = { uid: 'uid-1', fullName: 'Ana Perez', email: 'ana@prueba.com', role: 'cliente' as const };

const validForm = {
  productName: 'Pan integral',
  quantity: 2,
  deliveryAddress: 'Calle 10 #20-30',
  notes: 'Tocar el timbre',
};

// jsdom no tiene canvas ni carga de imágenes: se simulan lo justo para que
// compressImage corra de verdad. jpegSize decide cuánto "pesa" el JPEG que
// sale del canvas falso.
let jpegSize = 100 * 1024;

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:mock');
  URL.revokeObjectURL = vi.fn();
  jpegSize = 100 * 1024;
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = 400;
      naturalHeight = 300;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => this.onload?.());
      }
    },
  );
  const realCreateElement = document.createElement.bind(document);
  vi.spyOn(document, 'createElement').mockImplementation((tag: string) =>
    tag === 'canvas'
      ? ({
          width: 0,
          height: 0,
          getContext: () => ({ drawImage: vi.fn() }),
          toBlob: (cb: (b: Blob | null) => void) => cb(new Blob([new Uint8Array(jpegSize)], { type: 'image/jpeg' })),
        } as unknown as HTMLCanvasElement)
      : realCreateElement(tag),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('OrdersFormPage', () => {
  let component: OrdersFormPage;
  let fixture: ComponentFixture<OrdersFormPage>;
  let create: ReturnType<typeof vi.fn>;
  let toastCreate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    create = vi.fn(async () => 'order-id');
    toastCreate = vi.fn(async () => ({ present: async () => undefined }));
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { activeSession: async () => session } },
        { provide: OrderService, useValue: { create } },
        { provide: ToastController, useValue: { create: toastCreate } },
      ],
    });
    fixture = TestBed.createComponent(OrdersFormPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    component.form.setValue(validForm);
  });

  it('should create', () => expect(component).toBeTruthy());

  it('con foto comprime la imagen y crea el pedido con el data URL en imageUrl', async () => {
    component.photo.set({ blob: new Blob(['foto'], { type: 'image/jpeg' }), previewUrl: 'blob:preview' });

    await component.submit();

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ imageUrl: expect.stringMatching(/^data:image\/jpeg;base64,/) }),
      session,
    );
  });

  it('sin foto crea el pedido sin mandar imageUrl', async () => {
    await component.submit();

    expect(create).toHaveBeenCalledWith(expect.objectContaining({ imageUrl: undefined }), session);
  });

  it('si la compresión falla muestra el error y no crea el pedido', async () => {
    jpegSize = 300 * 1024;
    component.photo.set({ blob: new Blob(['foto']), previewUrl: 'blob:preview' });

    await component.submit();

    expect(create).not.toHaveBeenCalled();
    expect(toastCreate).toHaveBeenCalledWith(expect.objectContaining({ color: 'danger' }));
    expect(component.busy()).toBe(false);
  });
});

describe('OrdersFormPage con parámetros del catálogo', () => {
  it('prellena el producto cuando llegan producto y unidad por la ruta', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { activeSession: async () => session } },
        { provide: OrderService, useValue: { create: vi.fn() } },
        { provide: ToastController, useValue: { create: async () => ({ present: async () => undefined }) } },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: new Map([
                ['producto', 'Leche'],
                ['unidad', 'litro'],
              ]),
            },
          },
        },
      ],
    });

    const f = TestBed.createComponent(OrdersFormPage);
    expect(f.componentInstance.form.controls.productName.value).toBe('Leche (litro)');
  });
});
