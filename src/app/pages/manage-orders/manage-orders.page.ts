import { AsyncPipe, CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import {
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
import { firstValueFrom, take } from 'rxjs';

import { userMessage } from '../../core/error-message';
import { StaggerInDirective } from '../../core/stagger-in.directive';
import { orderStatusLabel } from '../../models/order-status';
import type { Order, OrderStatus } from '../../models/order.model';
import { OrderService } from '../../services/order.service';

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
  ],
})
export class ManageOrdersPage {
  private readonly orderService = inject(OrderService);
  private readonly toastController = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  orders$ = this.orderService.merchantOrders();
  readonly statusLabel = orderStatusLabel;
  readonly skeletonRows = [1, 2, 3];
  // La app corre sin zone.js: con signals la vista se entera sola de los
  // cambios que ocurren después de un await, sin marcarla a mano.
  readonly updatingOrderId = signal('');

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
    try {
      // La lista es un observable de onSnapshot: crear uno nuevo vuelve a
      // suscribir y trae el estado actual de Firestore.
      const orders = this.orderService.merchantOrders();
      this.orders$ = orders;
      await firstValueFrom(orders.pipe(take(1)));
      this.cdr.markForCheck();
    } catch {
      // Si la suscripción falla el refresher se cierra igual; la lista conserva
      // lo último que Firestore había enviado.
    } finally {
      await event.target.complete();
    }
  }
}
