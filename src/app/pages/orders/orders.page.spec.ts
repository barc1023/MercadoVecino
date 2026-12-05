import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import type { Order, OrderStatus } from '../../models/order.model';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

import { OrdersPage } from './orders.page';

describe('OrdersPage', () => {
  let component: OrdersPage;
  let fixture: ComponentFixture<OrdersPage>;
  let customerOrders: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    customerOrders = vi.fn((_uid: string, _status: OrderStatus | null) => of([] as Order[]));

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
    await component.ngOnInit();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('empieza mostrando todos los pedidos (sin filtro de estado)', () => {
    component.orders$?.subscribe();

    expect(component.selectedStatus).toBe('all');
    expect(customerOrders).toHaveBeenLastCalledWith('uid-1', null);
  });

  it('vuelve a consultar con el estado elegido', () => {
    component.orders$?.subscribe();

    component.filterByStatus('on_the_way');

    expect(component.selectedStatus).toBe('on_the_way');
    expect(customerOrders).toHaveBeenLastCalledWith('uid-1', 'on_the_way');
  });

  it('la opcion Todos quita el filtro', () => {
    component.orders$?.subscribe();
    component.filterByStatus('delivered');

    component.filterByStatus('all');

    expect(component.selectedStatus).toBe('all');
    expect(customerOrders).toHaveBeenLastCalledWith('uid-1', null);
  });

  it('ignora valores que no son estados validos', () => {
    component.orders$?.subscribe();

    component.filterByStatus('no-existe');

    expect(component.selectedStatus).toBe('all');
    expect(customerOrders).toHaveBeenLastCalledWith('uid-1', null);
  });
});
