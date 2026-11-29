import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import type { OnInit } from '@angular/core';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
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
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import type { Observable } from 'rxjs';
import { BehaviorSubject, switchMap } from 'rxjs';

import { orderStatusColor } from '../../core/order-status-color';
import { orderStatusLabel } from '../../models/order-status';
import type { Order, OrderStatus } from '../../models/order.model';
import { ORDER_STATUSES } from '../../models/order.model';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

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
    IonSegment,
    IonSegmentButton,
    IonSpinner,
  ],
})
export class OrdersPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly ordersService = inject(OrderService);
  private readonly cdr = inject(ChangeDetectorRef);

  orders$?: Observable<Order[]>;
  readonly statusLabel = orderStatusLabel;
  readonly statusColor = orderStatusColor;
  readonly statuses = ORDER_STATUSES;
  // 'all' es la opcion "Todos"; cualquier otro valor es un estado de pedido.
  selectedStatus: OrderStatus | 'all' = 'all';
  private readonly statusFilter$ = new BehaviorSubject<OrderStatus | null>(null);

  async ngOnInit(): Promise<void> {
    const session = await this.auth.activeSession();
    if (session) {
      // Cada cambio de filtro cierra la consulta anterior y abre una nueva con where.
      this.orders$ = this.statusFilter$.pipe(
        switchMap((status) => this.ordersService.customerOrders(session.uid, status)),
      );
      // La sesión llega de forma asíncrona y la vista no se entera sola: avisamos
      // que hay que redibujar, o la pantalla se queda en "Cargando pedidos…".
      this.cdr.markForCheck();
    }
  }

  filterByStatus(value: unknown): void {
    const status = ORDER_STATUSES.find((item) => item === value) ?? null;
    this.selectedStatus = status ?? 'all';
    this.statusFilter$.next(status);
  }
}
