import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSegment,
  IonSegmentButton,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  type RefresherCustomEvent,
} from '@ionic/angular';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  defer,
  filter,
  firstValueFrom,
  map,
  of,
  shareReplay,
  startWith,
  switchMap,
  take,
  throwError,
  type Observable,
} from 'rxjs';

import { userMessage } from '../../core/error-message';
import { orderStatusColor } from '../../core/order-status-color';
import { StaggerInDirective } from '../../core/stagger-in.directive';
import { orderStatusLabel } from '../../models/order-status';
import type { Order, OrderStatus } from '../../models/order.model';
import { ORDER_STATUSES } from '../../models/order.model';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

type OrdersViewState =
  | { status: 'loading'; requestId: number }
  | { status: 'loaded'; requestId: number; orders: Order[] }
  | { status: 'error'; requestId: number; message: string };

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  styleUrls: ['./orders.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    DatePipe,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonNote,
    IonRefresher,
    IonRefresherContent,
    IonSegment,
    IonSegmentButton,
    IonSkeletonText,
    StaggerInDirective,
  ],
})
export class OrdersPage {
  private readonly auth = inject(AuthService);
  private readonly ordersService = inject(OrderService);
  private readonly retryRequest$ = new BehaviorSubject(0);

  readonly ordersState$: Observable<OrdersViewState> = this.retryRequest$.pipe(
    switchMap((requestId) =>
      defer(() => this.auth.activeSession()).pipe(
        switchMap((session) =>
          session ? this.ordersService.customerOrders(session.uid) : throwError(() => new Error('SESSION_NOT_FOUND')),
        ),
        map((orders): OrdersViewState => ({ status: 'loaded', requestId, orders })),
        startWith({ status: 'loading', requestId } satisfies OrdersViewState),
        catchError((error: unknown) =>
          of<OrdersViewState>({
            status: 'error',
            requestId,
            message: userMessage(
              error,
              'No se pudieron cargar tus pedidos. Comprueba tu conexión e inténtalo de nuevo.',
            ),
          }),
        ),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly statusLabel = orderStatusLabel;
  readonly statusColor = orderStatusColor;
  readonly skeletonRows = [1, 2, 3];
  readonly statuses = ORDER_STATUSES;
  // 'all' es la opcion "Todos"; cualquier otro valor es un estado de pedido.
  readonly selectedStatus = signal<OrderStatus | 'all'>('all');
  // En la vista del filtro vacio el estado nunca es 'all', asi que aqui ya hay etiqueta.
  readonly selectedStatusLabel = computed(() => {
    const status = this.selectedStatus();
    return status === 'all' ? '' : this.statusLabel[status];
  });

  // El filtro se aplica en el cliente sobre la lista ya cargada: la consulta a
  // Firestore sigue siendo ownerUid + createdAt y no pide un indice nuevo.
  readonly viewState$: Observable<OrdersViewState> = combineLatest([
    this.ordersState$,
    toObservable(this.selectedStatus),
  ]).pipe(
    map(([state, status]) =>
      state.status === 'loaded' && status !== 'all'
        ? { ...state, orders: state.orders.filter((order) => order.status === status) }
        : state,
    ),
  );

  retry(): void {
    this.retryRequest$.next(this.retryRequest$.value + 1);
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

  filterByStatus(value: unknown): void {
    this.selectedStatus.set(ORDER_STATUSES.find((item) => item === value) ?? 'all');
  }
}
