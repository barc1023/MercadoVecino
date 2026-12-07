import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterLink } from '@angular/router';

import { CatalogPage } from './catalog.page';

describe('CatalogPage', () => {
  let component: CatalogPage;
  let fixture: ComponentFixture<CatalogPage>;

  const search = (term: string): void => {
    component.query.set(term);
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(CatalogPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filtra por categoría', () => {
    component.filterByCategory('bebidas-lacteos');

    expect(component.products().length).toBeGreaterThan(0);
    expect(component.products().every((p) => p.categoria === 'bebidas-lacteos')).toBe(true);
  });

  it('la búsqueda ignora mayúsculas y tildes', () => {
    search('limon');

    expect(component.products().map((p) => p.id)).toEqual(['limon']);
  });

  it('combina búsqueda y categoría', () => {
    component.filterByCategory('frutas-verduras');
    search('papa');

    expect(component.products().map((p) => p.id)).toEqual(['papa']);
  });

  it('muestra el estado vacío cuando nada coincide', () => {
    search('xyz-no-existe');

    expect(fixture.nativeElement.textContent).toContain('Sin resultados');
  });

  it('Pedir navega a /orders/new con el producto y la unidad en los parámetros', () => {
    component.filterByCategory('bebidas-lacteos');
    fixture.detectChanges();

    const links = fixture.debugElement.queryAll(By.directive(RouterLink)).map((de) => de.injector.get(RouterLink));

    const leche = links.find((link) => link.queryParams?.['producto'] === 'Leche');
    expect(leche).toBeTruthy();
    expect(leche?.urlTree?.toString()).toContain('/orders/new');
    expect(leche?.queryParams).toEqual({ producto: 'Leche', unidad: 'litro' });
  });
});
