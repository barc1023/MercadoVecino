import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonButtons,
  IonMenuButton,
  IonTitle,
  IonContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonButton,
  type SearchbarCustomEvent,
} from '@ionic/angular';

import { CATALOG_CATEGORIES, CATALOG_PRODUCTS } from '../../core/catalog-data';
import { StaggerInDirective } from '../../core/stagger-in.directive';

// Quita tildes y pasa a minúsculas para que "limon" encuentre "Limón".
const normalize = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.page.html',
  styleUrls: ['./catalog.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonButton,
    StaggerInDirective,
  ],
})
export class CatalogPage {
  readonly categories = CATALOG_CATEGORIES;
  readonly query = signal('');
  readonly selectedCategory = signal('all');

  readonly products = computed(() => {
    const term = normalize(this.query().trim());
    const category = this.selectedCategory();
    return CATALOG_PRODUCTS.filter(
      (product) =>
        (category === 'all' || product.categoria === category) && (!term || normalize(product.nombre).includes(term)),
    );
  });

  onSearch(event: SearchbarCustomEvent): void {
    this.query.set(event.detail.value ?? '');
  }

  filterByCategory(value: unknown): void {
    this.selectedCategory.set(typeof value === 'string' ? value : 'all');
  }
}
