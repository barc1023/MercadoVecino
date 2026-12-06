import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Subject } from 'rxjs';

import type { Order, OrderStatus } from '../../models/order.model';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

import { OrdersPage } from './orders.page';

function makeOrder(id: string, status: OrderStatus): Order {
  return {
    id,
    productName: `Pedido ${id}`,
    quantity: 1,
    deliveryAddress: 'Calle 1',
    notes: '',
    ownerUid: 'uid-1',
    ownerName: 'Ana',
    ownerEmail: 'ana@test.com',
    status,
  };
}

describe('OrdersPage', () => {
  let component: OrdersPage;
  let fixture: ComponentFixture<OrdersPage>;
  let customerOrders: ReturnType<typeof vi.fn>;
  let requests: Subject<Order[]>[];

  beforeEach(() => {
    requests = [];
    customerOrders = vi.fn(() => {
      const request = new Subject<Order[]>();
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

  describe('filtro por estado', () => {
    let loadedOrders: Order[] | undefined;

    const emitOrders = async (orders: Order[]) => {
      requests[0].next(orders);
      await fixture.whenStable();
    };

    beforeEach(async () => {
      await fixture.whenStable();
      component.viewState$.subscribe((state) => {
        if (state.status === 'loaded') {
          loadedOrders = state.orders;
        }
      });
    });

    it('consulta todos los pedidos del cliente sin filtro de estado', async () => {
      await emitOrders([makeOrder('pedido-1', 'pending')]);

      expect(customerOrders).toHaveBeenCalledTimes(1);
      expect(customerOrders).toHaveBeenCalledWith('uid-1');
      expect(component.selectedStatus()).toBe('all');
      expect(loadedOrders).toHaveLength(1);
    });

    it('filtra la lista en el cliente sin volver a consultar Firestore', async () => {
      await emitOrders([makeOrder('pedido-1', 'pending'), makeOrder('pedido-2', 'delivered')]);

      component.filterByStatus('delivered');
      await fixture.whenStable();

      expect(component.selectedStatus()).toBe('delivered');
      expect(loadedOrders?.map((order) => order.id)).toEqual(['pedido-2']);
      expect(customerOrders).toHaveBeenCalledTimes(1);
    });

    it('la opcion Todos vuelve a mostrar todos los pedidos', async () => {
      await emitOrders([makeOrder('pedido-1', 'pending'), makeOrder('pedido-2', 'delivered')]);

      component.filterByStatus('delivered');
      component.filterByStatus('all');
      await fixture.whenStable();

      expect(component.selectedStatus()).toBe('all');
      expect(loadedOrders).toHaveLength(2);
    });

    it('ignora valores que no son estados validos', async () => {
      await emitOrders([makeOrder('pedido-1', 'pending')]);

      component.filterByStatus('no-existe');
      await fixture.whenStable();

      expect(component.selectedStatus()).toBe('all');
      expect(loadedOrders).toHaveLength(1);
    });

    it('muestra un mensaje propio cuando el filtro no tiene resultados', async () => {
      await emitOrders([makeOrder('pedido-1', 'pending')]);

      component.filterByStatus('delivered');
      fixture.detectChanges();

      expect(fixture.nativeElement.textContent).toContain('No tienes pedidos en estado Entregado');
    });
  });
});
