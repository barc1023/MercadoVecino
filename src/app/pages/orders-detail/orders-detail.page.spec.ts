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
  let requests: Subject<null>[];

  beforeEach(() => {
    requests = [];
    orderById = vi.fn(() => {
      const request = new Subject<null>();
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
});
