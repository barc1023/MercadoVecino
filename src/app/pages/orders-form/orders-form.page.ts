import { CommonModule } from '@angular/common';
import { Component, inject, signal, type OnDestroy } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonImg,
  IonInput,
  IonItem,
  IonLabel,
  IonNote,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { compressImage } from '../../core/compress-image';
import { userMessage } from '../../core/error-message';
import { takePhoto } from '../../core/take-photo';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/order.service';

@Component({
  selector: 'app-orders-form',
  templateUrl: './orders-form.page.html',
  styleUrls: ['./orders-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonImg,
    IonInput,
    IonItem,
    IonLabel,
    IonNote,
    IonSpinner,
    IonTextarea,
    IonTitle,
    IonToolbar,
  ],
})
export class OrdersFormPage implements OnDestroy {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastController = inject(ToastController);
  readonly form = this.formBuilder.nonNullable.group({
    productName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    quantity: [1, [Validators.required, Validators.min(1), Validators.max(99)]],
    deliveryAddress: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(180)]],
    notes: ['', [Validators.maxLength(300)]],
  });
  // La app corre sin zone.js: con signals la vista se entera sola de los
  // cambios que ocurren después de un await, sin marcarla a mano.
  readonly busy = signal(false);
  // Blob para subir después y previewUrl solo para mostrarla en pantalla.
  readonly photo = signal<{ blob: Blob; previewUrl: string } | null>(null);

  constructor() {
    // El catálogo llega con ?producto=…&unidad=… para prellenar el pedido.
    const producto = this.route.snapshot.queryParamMap.get('producto');
    if (producto) {
      const unidad = this.route.snapshot.queryParamMap.get('unidad');
      this.form.controls.productName.setValue(unidad ? `${producto} (${unidad})` : producto);
    }
  }

  async attachPhoto(): Promise<void> {
    const blob = await takePhoto(this.toastController);
    if (!blob) return;
    this.clearPhoto();
    this.photo.set({ blob, previewUrl: URL.createObjectURL(blob) });
  }

  removePhoto(): void {
    this.clearPhoto();
    this.photo.set(null);
  }

  ngOnDestroy(): void {
    this.clearPhoto();
  }

  private clearPhoto(): void {
    const current = this.photo();
    if (current) URL.revokeObjectURL(current.previewUrl);
  }

  async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const session = await this.auth.activeSession();
    if (!session) {
      await this.router.navigateByUrl('/login', { replaceUrl: true });
      return;
    }
    this.busy.set(true);
    try {
      const raw = this.form.getRawValue();
      // ion-input siempre entrega texto; el modelo espera la cantidad como número.
      // La foto se comprime a un JPEG en data URL y viaja dentro del documento
      // del pedido (plan Spark, sin Cloud Storage). Si no comprime, no se crea.
      const imageUrl = this.photo() ? await compressImage(this.photo()!.blob) : undefined;
      await this.orders.create({ ...raw, quantity: Number(raw.quantity), imageUrl }, session);
      await this.router.navigateByUrl('/orders', { replaceUrl: true });
      await this.showMessage('Pedido creado correctamente.', 'success');
    } catch (error) {
      await this.showMessage(userMessage(error, 'No se pudo guardar el pedido.'), 'danger');
    } finally {
      this.busy.set(false);
    }
  }

  private async showMessage(message: string, color: 'success' | 'danger'): Promise<void> {
    const toast = await this.toastController.create({ message, duration: 2500, color, position: 'bottom' });
    await toast.present();
  }
}
