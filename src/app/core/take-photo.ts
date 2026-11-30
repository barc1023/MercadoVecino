import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import type { ToastController } from '@ionic/angular';

// Abre la cámara o la galería (el sistema pregunta cuál) y devuelve la foto como
// Blob. Si el usuario cancela o niega el permiso avisa con un toast y devuelve
// null: el formulario sigue funcionando igual.
export async function takePhoto(toastController: ToastController): Promise<Blob | null> {
  let photo;
  try {
    photo = await Camera.getPhoto({
      quality: 70,
      width: 1024,
      resultType: CameraResultType.Uri,
      source: CameraSource.Prompt,
    });
  } catch (error) {
    const cancelled = error instanceof Error && /cancel/i.test(error.message);
    await notify(
      toastController,
      cancelled
        ? 'No se agregó la foto.'
        : 'No se pudo obtener la foto. Revisa el permiso de cámara y vuelve a intentar.',
      cancelled ? 'medium' : 'warning',
    );
    return null;
  }

  const webPath = photo.webPath;
  if (!webPath) {
    await notify(toastController, 'No se pudo leer la foto. Intenta con otra.', 'warning');
    return null;
  }

  try {
    const response = await fetch(webPath);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.blob();
  } catch {
    await notify(toastController, 'No se pudo leer la foto. Intenta con otra.', 'warning');
    return null;
  }
}

async function notify(toastController: ToastController, message: string, color: 'medium' | 'warning'): Promise<void> {
  const toast = await toastController.create({ message, duration: 2500, color, position: 'bottom' });
  await toast.present();
}
