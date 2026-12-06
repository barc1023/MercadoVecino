import { AsyncPipe, CommonModule, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonImg,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { BehaviorSubject, catchError, defer, map, of, shareReplay, startWith, switchMap, type Observable } from 'rxjs';

import { userMessage } from '../../core/error-message';
import { orderStatusColor } from '../../core/order-status-color';
import { orderStatusLabel } from '../../models/order-status';
import type { Order } from '../../models/order.model';
import { OrderService } from '../../services/order.service';

type OrderViewState =
  | { status: 'loading'; requestId: number }
  | { status: 'loaded'; requestId: number; order: Order }
  | { status: 'empty'; requestId: number }
  | { status: 'error'; requestId: number; message: string };

@Component({
  selector: 'app-orders-detail',
  templateUrl: './orders-detail.page.html',
  styleUrls: ['./orders-detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    AsyncPipe,
    DatePipe,
    RouterLink,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonImg,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class OrdersDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly orders = inject(OrderService);
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);
  private readonly retryRequest$ = new BehaviorSubject(0);
  readonly orderId = this.route.snapshot.paramMap.get('id') ?? '';
  readonly orderState$: Observable<OrderViewState> = this.retryRequest$.pipe(
    switchMap((requestId) =>
      defer(() => this.orders.orderById(this.orderId)).pipe(
        map((order): OrderViewState =>
          order ? { status: 'loaded', requestId, order } : { status: 'empty', requestId },
        ),
        startWith({ status: 'loading', requestId } satisfies OrderViewState),
        catchError((error: unknown) =>
          of<OrderViewState>({
            status: 'error',
            requestId,
            message: userMessage(
              error,
              'No se pudo cargar el detalle del pedido. Comprueba tu conexión e inténtalo de nuevo.',
            ),
          }),
        ),
      ),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  readonly statusLabel = orderStatusLabel;
  readonly statusColor = orderStatusColor;
  // La app corre sin zone.js: con signals la vista se entera sola de los
  // cambios que ocurren después de un await, sin marcarla a mano.
  readonly cancelling = signal(false);

  retry(): void {
    this.retryRequest$.next(this.retryRequest$.value + 1);
  }

  async confirmCancellation(order: Order): Promise<void> {
    const alert = await this.alertController.create({
      header: '¿Cancelar pedido?',
      message: 'El pedido se conservará en tu historial, pero el comercio ya no deberá prepararlo.',
      buttons: [
        { text: 'Volver', role: 'cancel' },
        { text: 'Cancelar pedido', role: 'destructive', handler: () => void this.cancel(order) },
      ],
    });
    await alert.present();
  }

  private async cancel(order: Order): Promise<void> {
    this.cancelling.set(true);
    try {
      await this.orders.cancel(order.id, order.status);
      await this.showMessage('Pedido cancelado.', 'success');
    } catch (error) {
      await this.showMessage(userMessage(error, 'No se pudo cancelar el pedido.'), 'danger');
    } finally {
      this.cancelling.set(false);
    }
  }

  private async showMessage(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2500, color });
    await toast.present();
  }
}
