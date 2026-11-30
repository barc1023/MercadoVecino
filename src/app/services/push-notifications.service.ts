import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '../core/firebase';

@Injectable({
  providedIn: 'root',
})
export class PushNotificationsService {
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

await PushNotifications.addListener(
  'registration',
  async ({ value: token }) => {
    const tokenId = await this.tokenDocumentId(token);

    await setDoc(
      doc(db, 'users', uid, 'notificationTokens', tokenId),
      {
        token,
        platform: 'android',
        updatedAt: serverTimestamp(),
      },
    );
  },
);

    await PushNotifications.addListener(
      'registrationError',
      (error) => {
        console.error('Error al registrar el dispositivo', error);
      },
    );

    await PushNotifications.addListener(
      'pushNotificationReceived',
      (notification) => {
        console.log('Notificación recibida:', notification);
      },
    );

    await PushNotifications.addListener(
      'pushNotificationActionPerformed',
      (event) => {
        console.log('Notificación abierta:', event.notification);
      },
    );

    const permission = await PushNotifications.checkPermissions();

    if (permission.receive === 'prompt') {
      const request = await PushNotifications.requestPermissions();

      if (request.receive !== 'granted') {
        return;
      }
    } else if (permission.receive !== 'granted') {
      return;
    }

    await PushNotifications.register();
  }
}