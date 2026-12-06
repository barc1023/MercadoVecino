import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

import { OrdersPage } from './orders.page';

describe('OrdersPage', () => {
  let component: OrdersPage;
  let fixture: ComponentFixture<OrdersPage>;
  let customerOrders: ReturnType<typeof vi.fn>;
  let requests: Subject<never[]>[];

  beforeEach(() => {
    requests = [];
    customerOrders = vi.fn(() => {
      const request = new Subject<never[]>();
      requests.push(request);
      return request.asObservable();
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            activeSession: async () => ({ uid: 'uid-1', fullName: 'Ana', email: 'ana@test.com', role: 'cliente' }),
          },
        },
        { provide: OrderService, useValue: { customerOrders } },
      ],
    });
    fixture = TestBed.createComponent(OrdersPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows a loading error and lets the customer retry', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Cargando pedidos');
    expect(requests).toHaveLength(1);

    requests[0].error(new Error('offline'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No pudimos cargar tus pedidos');
    expect(fixture.nativeElement.textContent).toContain('Comprueba tu conexión');

    const retryButton = fixture.nativeElement.querySelector('.error-state ion-button') as HTMLElement;
    retryButton.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(customerOrders).toHaveBeenCalledTimes(2);
    requests[1].next([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Aún no tienes pedidos');
  });
});
