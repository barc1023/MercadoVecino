import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Subject } from 'rxjs';

import { OrderService } from '../../services/order.service';

import { OrdersDetailPage } from './orders-detail.page';

describe('OrdersDetailPage', () => {
  let component: OrdersDetailPage;
  let fixture: ComponentFixture<OrdersDetailPage>;
  let orderById: ReturnType<typeof vi.fn>;
  let requests: Subject<unknown>[];

  beforeEach(() => {
    requests = [];
    orderById = vi.fn(() => {
      const request = new Subject<unknown>();
      requests.push(request);
      return request.asObservable();
    });
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: convertToParamMap({ id: 'order-id' }) } } },
        { provide: OrderService, useValue: { orderById, cancel: async () => undefined } },
      ],
    });
    fixture = TestBed.createComponent(OrdersDetailPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => expect(component).toBeTruthy());

  it('shows a loading error, retries, and handles a missing order', () => {
    expect(fixture.nativeElement.textContent).toContain('Cargando pedido');
    expect(requests).toHaveLength(1);

    requests[0].error(new Error('offline'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No pudimos cargar el pedido');

    const retryButton = fixture.nativeElement.querySelector('.error-state ion-button') as HTMLElement;
    retryButton.click();
    fixture.detectChanges();

    expect(orderById).toHaveBeenCalledTimes(2);
    requests[1].next(null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No encontramos este pedido');
  });

  const order = {
    id: 'order-id',
    productName: 'Pan integral',
    quantity: 2,
    deliveryAddress: 'Calle 10 #20-30',
    notes: '',
    ownerUid: 'uid-1',
    ownerName: 'Ana Perez',
    ownerEmail: 'ana@prueba.com',
    status: 'pending',
  };

  it('muestra la foto cuando el pedido trae imageUrl', () => {
    requests[0].next({ ...order, imageUrl: 'data:image/jpeg;base64,/9j/4AAQ' });
    fixture.detectChanges();

    const photo = fixture.nativeElement.querySelector('img.order-photo') as HTMLImageElement | null;
    expect(photo?.getAttribute('src')).toContain('data:image/jpeg');
    expect(fixture.nativeElement.textContent).not.toContain('Sin imagen');
  });

  it('no muestra imagen cuando el pedido no trae imageUrl', () => {
    requests[0].next(order);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.order-photo')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Sin imagen');
  });
});
