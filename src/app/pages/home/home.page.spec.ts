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

  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let router: Router;
  let session$: BehaviorSubject<AppSession | null>;

  const clickButton = (text: string): void => {
    const button = Array.from(fixture.nativeElement.querySelectorAll('ion-button') as NodeListOf<HTMLElement>).find(
      (el) => el.textContent?.trim() === text,
    );
    expect(button, `botón "${text}"`).toBeTruthy();
    button!.click();
  };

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
    ['Ver mis pedidos', '/orders'],
  ])('el botón "%s" navega a %s', async (text, url) => {
    clickButton(text);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe(url);
  });
});
