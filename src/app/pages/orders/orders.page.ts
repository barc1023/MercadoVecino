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
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  type RefresherCustomEvent,
} from '@ionic/angular';
import { firstValueFrom, take, type Observable } from 'rxjs';

import { orderStatusColor } from '../../core/order-status-color';
import { StaggerInDirective } from '../../core/stagger-in.directive';
import { orderStatusLabel } from '../../models/order-status';
import type { Order } from '../../models/order.model';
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
    IonRefresher,
    IonRefresherContent,
    IonSkeletonText,
    StaggerInDirective,
  ],
})
export class OrdersPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly ordersService = inject(OrderService);
  private readonly cdr = inject(ChangeDetectorRef);

  orders$?: Observable<Order[]>;
  readonly statusLabel = orderStatusLabel;
  readonly statusColor = orderStatusColor;
  readonly skeletonRows = [1, 2, 3];

  async ngOnInit(): Promise<void> {
    const session = await this.auth.activeSession();
    if (session) {
      this.orders$ = this.ordersService.customerOrders(session.uid);
      // La sesión llega de forma asíncrona y la vista no se entera sola: avisamos
      // que hay que redibujar, o la pantalla se queda en "Cargando pedidos…".
      this.cdr.markForCheck();
    }
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      const session = await this.auth.activeSession();
      if (session) {
        // La lista es un observable de onSnapshot: crear uno nuevo vuelve a
        // suscribir y trae el estado actual de Firestore.
        const orders = this.ordersService.customerOrders(session.uid);
        this.orders$ = orders;
        await firstValueFrom(orders.pipe(take(1)));
        this.cdr.markForCheck();
      }
    } catch {
      // Si la suscripción falla el refresher se cierra igual; la lista conserva
      // lo último que Firestore había enviado.
    } finally {
      await event.target.complete();
    }
  }
}
