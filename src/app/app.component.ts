import { CommonModule } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonMenu,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonMenuToggle,
  IonRouterOutlet,
  IonButton,
  IonFooter,
} from '@ionic/angular';

import { AuthService } from './services/auth.service';
import { PushNotificationsService } from './services/push-notifications.service';
import { SessionService } from './services/session.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonMenuToggle,
    IonRouterOutlet,
    IonButton,
    IonFooter,
  ],
})
export class AppComponent implements OnInit {
  private readonly sessionService = inject(SessionService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly session = toSignal(this.sessionService.session$, { initialValue: null });
  private readonly pushNotificationsService = inject(PushNotificationsService);

  async ngOnInit(): Promise<void> {
    await this.authService.initializeSession();
    const session = await this.authService.activeSession();
    if (session) {
      await this.router.navigateByUrl('/home', { replaceUrl: true });
      await this.pushNotificationsService.initialize(session.uid);
    } else {
      await this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  }

  async logout(): Promise<void> {
    const uid = this.session()?.uid;
    if (uid) {
      // Si no hay red no se bloquea el cierre de sesión (espera máxima: 3 s).
      await Promise.race([
        this.pushNotificationsService.removeDevice(uid).catch((error: unknown) => console.error(error)),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);
    }
    await this.authService.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
