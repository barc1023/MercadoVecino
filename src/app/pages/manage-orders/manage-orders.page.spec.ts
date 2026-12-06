import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';

import { OrderService } from '../../services/order.service';

import { ManageOrdersPage } from './manage-orders.page';

describe('ManageOrdersPage', () => {
  let component: ManageOrdersPage;
  let fixture: ComponentFixture<ManageOrdersPage>;
  let merchantOrders: ReturnType<typeof vi.fn>;
  let requests: Subject<never[]>[];

  beforeEach(() => {
    requests = [];
    merchantOrders = vi.fn(() => {
      const request = new Subject<never[]>();
      requests.push(request);
      return request.asObservable();
    });
    TestBed.configureTestingModule({
      providers: [{ provide: OrderService, useValue: { merchantOrders, nextMerchantStatuses: () => [] } }],
    });
    fixture = TestBed.createComponent(ManageOrdersPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a loading error and lets the merchant retry', () => {
    expect(fixture.nativeElement.textContent).toContain('Cargando pedidos');
    expect(requests).toHaveLength(1);

    requests[0].error(new Error('offline'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No pudimos cargar los pedidos');
    expect(fixture.nativeElement.textContent).toContain('Comprueba tu conexión');

    const retryButton = fixture.nativeElement.querySelector('.error-state ion-button') as HTMLElement;
    retryButton.click();
    fixture.detectChanges();

    expect(merchantOrders).toHaveBeenCalledTimes(2);
    requests[1].next([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay pedidos todavía');
  });
});
