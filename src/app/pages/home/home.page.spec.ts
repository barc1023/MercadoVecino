import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { routes } from '../../app.routes';
import type { AppSession } from '../../models/user-profile.model';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';
import { SessionService } from '../../services/session.service';

import { HomePage } from './home.page';

describe('HomePage', () => {
  const cliente: AppSession = { uid: 'uid-1', fullName: 'Ana', email: 'ana@test.com', role: 'cliente' };
  const comerciante: AppSession = { uid: 'uid-2', fullName: 'Luis', email: 'luis@test.com', role: 'comerciante' };

  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let router: Router;
  let session$: BehaviorSubject<AppSession | null>;

  const clickLink = (text: string): void => {
    const link = Array.from(fixture.nativeElement.querySelectorAll('a[routerLink]') as NodeListOf<HTMLElement>).find(
      (el) => el.textContent?.includes(text),
    );
    expect(link, `enlace "${text}"`).toBeTruthy();
    link!.click();
  };

  const texts = (): string => fixture.nativeElement.textContent ?? '';

  beforeEach(async () => {
    session$ = new BehaviorSubject<AppSession | null>(cliente);
    await TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        {
          provide: AuthService,
          useValue: {
            activeSession: vi.fn(async () => session$.value),
            initializeSession: vi.fn(async () => session$.value),
          },
        },
        { provide: SessionService, useValue: { session$ } },
        {
          provide: OrderService,
          useValue: { customerOrders: vi.fn(() => new BehaviorSubject([])) },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it.each([
    ['Hacer un pedido', '/orders/new'],
    ['Mis pedidos', '/orders'],
    ['Catálogo', '/catalog'],
  ])('el acceso "%s" navega a %s', async (text, url) => {
    clickLink(text);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe(url);
  });

  it('el comerciante ve Gestionar pedidos y no Hacer un pedido', async () => {
    session$.next(comerciante);
    fixture.detectChanges();

    expect(texts()).not.toContain('Hacer un pedido');

    clickLink('Gestionar pedidos');
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/manage-orders');
  });
});
