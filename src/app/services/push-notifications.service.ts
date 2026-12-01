import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { PushNotifications } from '@capacitor/push-notifications';
import { ToastController } from '@ionic/angular';
import { doc, deleteDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '../core/firebase';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
  private static readonly tokenKey = 'mercado-vecino-token-id';
  private readonly router = inject(Router);
  private readonly toastController = inject(ToastController);

  private async tokenDocumentId(token: string): Promise<string> {
    const bytes = new TextEncoder().encode(token);
    const digest = await crypto.subtle.digest('SHA-256', bytes);

    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }

  async initialize(uid: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await PushNotifications.removeAllListeners();

    await PushNotifications.addListener('registration', async ({ value: token }) => {
      const tokenId = await this.tokenDocumentId(token);

      await setDoc(doc(db, 'users', uid, 'notificationTokens', tokenId), {
        token,
        platform: 'android',
        updatedAt: serverTimestamp(),
      });
      await Preferences.set({ key: PushNotificationsService.tokenKey, value: tokenId });
    });

    await PushNotifications.addListener('registrationError', (error) => {
      console.error('Error al registrar el dispositivo', error);
    });

    await PushNotifications.addListener('pushNotificationReceived', (notification) => {
      console.log('Notificación recibida:', notification);
    });

    await PushNotifications.addListener('pushNotificationActionPerformed', (event) => {
      const orderId: unknown = event.notification.data?.orderId;
      if (typeof orderId === 'string') {
        void this.router.navigate(['/orders', orderId]);
      }
    });

    let { receive } = await PushNotifications.checkPermissions();

    if (receive === 'prompt' || receive === 'prompt-with-rationale') {
      ({ receive } = await PushNotifications.requestPermissions());
    }

    if (receive !== 'granted') {
      await this.warnPermissionDenied();
      return;
    }

    await PushNotifications.register();
  }

  /** Se llama ANTES de cerrar sesión: las reglas exigen ser el dueño para borrar. */
  async removeDevice(uid: string): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return;
    }

    await PushNotifications.removeAllListeners();

    const { value: tokenId } = await Preferences.get({ key: PushNotificationsService.tokenKey });
    if (!tokenId) {
      return;
    }

    await deleteDoc(doc(db, 'users', uid, 'notificationTokens', tokenId));
    await Preferences.remove({ key: PushNotificationsService.tokenKey });
  }

  private async warnPermissionDenied(): Promise<void> {
    const toast = await this.toastController.create({
      message: 'Sin permiso de notificaciones no recibirás avisos. Puedes activarlo en los ajustes del teléfono.',
      duration: 4000,
      color: 'warning',
      position: 'bottom',
    });
    await toast.present();
  }
}
