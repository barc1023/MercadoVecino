import { CommonModule } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonBadge, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { imageOutline } from 'ionicons/icons';

import { orderStatusColor } from '../../core/order-status-color';
import { orderStatusLabel } from '../../models/order-status';
import type { Order } from '../../models/order.model';

// Tarjeta de pedido reutilizable: el cliente la usa como enlace al detalle y el
// comerciante proyecta datos extra (cliente, dirección, selector de estado).
// Las listas nunca cargan la imagen: solo se marca con un icono.
@Component({
  selector: 'app-order-card',
  standalone: true,
  imports: [CommonModule, RouterLink, IonBadge, IonIcon],
  template: `
    <article class="order-card" [class.clickable]="!!link()" [routerLink]="link()">
      <div class="order-card-main">
        <h2>
          {{ order().productName }} <span class="qty">· {{ order().quantity }} u.</span>
        </h2>
        <ng-content></ng-content>
        <p class="order-date">{{ order().createdAt?.toDate() | date: 'd MMM, y' }}</p>
      </div>
      <div class="order-card-side">
        @if (order().imageUrl) {
          <ion-icon name="image-outline" aria-label="Con foto"></ion-icon>
        }
        <ion-badge [color]="statusColor[order().status]">{{ statusLabel[order().status] }}</ion-badge>
        <ng-content select="[side]"></ng-content>
      </div>
    </article>
  `,
  styles: `
    .order-card {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      align-items: flex-start;
      background: var(--ion-item-background);
      border-radius: 14px;
      padding: 14px 16px;
      margin-bottom: 10px;
    }
    .clickable {
      cursor: pointer;
    }
    .order-card-main {
      flex: 1;
      min-width: 0;
    }
    .order-card-main h2 {
      color: var(--ion-text-color);
      font-size: 1.05rem;
      font-weight: 700;
      margin: 0 0 4px;
    }
    .order-card-main h2 .qty {
      font-weight: 500;
      color: var(--ion-color-medium);
    }
    .order-card-main p {
      color: var(--ion-color-medium);
      font-size: 0.85rem;
      margin: 2px 0;
    }
    .order-date {
      margin-top: 6px;
    }
    .order-card-side {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 8px;
      flex-shrink: 0;
    }
    .order-card-side ion-icon {
      font-size: 1.3rem;
      color: var(--ion-color-medium);
    }
  `,
})
export class OrderCardComponent {
  readonly order = input.required<Order>();
  readonly link = input<readonly unknown[] | null>(null);
  readonly statusColor = orderStatusColor;
  readonly statusLabel = orderStatusLabel;

  constructor() {
    addIcons({ imageOutline });
  }
}
