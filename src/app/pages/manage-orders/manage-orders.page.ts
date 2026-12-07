import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonList,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  ToastController,
  type RefresherCustomEvent,
} from '@ionic/angular';
import {
  BehaviorSubject,
  catchError,
  defer,
  filter,
  firstValueFrom,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
  take,
  type Observable,
} from 'rxjs';

import { userMessage } from '../../core/error-message';
import { StaggerInDirective } from '../../core/stagger-in.directive';
import { orderStatusLabel } from '../../models/order-status';
import type { Order, OrderStatus } from '../../models/order.model';
import { OrderService } from '../../services/order.service';
import { OrderCardComponent } from '../../shared/order-card/order-card.component';

type OrdersViewState =
  | { status: 'loading'; requestId: number }
  | { status: 'loaded'; requestId: number; orders: Order[] }
  | { status: 'error'; requestId: number; message: string };

@Component({
  selector: 'app-manage-orders',
  templateUrl: './manage-orders.page.html',
  styleUrls: ['./manage-orders.page.scss'],
  imports: [
    CommonModule,
    AsyncPipe,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonNote,
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    StaggerInDirective,
    OrderCardComponent,
  ],
})
export class ManageOrdersPage {
  private readonly orderService = inject(OrderService);
  private readonly toastController = inject(ToastController);
  private readonly retryRequest$ = new BehaviorSubject(0);

  readonly ordersState$: Observable<OrdersViewState> = this.retryRequest$.pipe(
    switchMap((requestId) =>
      defer(() => this.orderService.merchantOrders()).pipe(
        map((orders): OrdersViewState => ({ status: 'loaded', requestId, orders })),
        startWith({ status: 'loading', requestId } satisfies OrdersViewState),
        catchError((error: unknown) =>
          of<OrdersViewState>({
            status: 'error',
            requestId,
            message: userMessage(
              error,
              'No se pudieron cargar los pedidos recibidos. Comprueba tu conexión e inténtalo de nuevo.',
            ),
          }),
        ),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  readonly statusLabel = orderStatusLabel;
  readonly skeletonRows = [1, 2, 3];
  // La app corre sin zone.js: con signals la vista se entera sola de los
  // cambios que ocurren después de un await, sin marcarla a mano.
  readonly updatingOrderId = signal('');

  retry(): void {
    this.retryRequest$.next(this.retryRequest$.value + 1);
  }

  statusOptions(status: OrderStatus): OrderStatus[] {
    return [status, ...this.orderService.nextMerchantStatuses(status)];
  }

  async updateStatus(order: Order, status: OrderStatus): Promise<void> {
    if (status === order.status) return;
    this.updatingOrderId.set(order.id);
    try {
      await this.orderService.updateStatus(order.id, order.status, status);
      const toast = await this.toastController.create({
        message: 'Estado actualizado.',
        duration: 1800,
        color: 'success',
      });
      await toast.present();
    } catch (error) {
      const toast = await this.toastController.create({
        message: userMessage(error, 'No se pudo actualizar el estado.'),
        duration: 2600,
        color: 'danger',
      });
      await toast.present();
    } finally {
      this.updatingOrderId.set('');
    }
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    const requestId = this.retryRequest$.value + 1;
    const refreshed = firstValueFrom(
      this.ordersState$.pipe(
        filter((state) => state.requestId === requestId && state.status !== 'loading'),
        take(1),
      ),
    );
    this.retryRequest$.next(requestId);

    try {
      await refreshed;
    } finally {
      await event.target.complete();
    }
  }
}
