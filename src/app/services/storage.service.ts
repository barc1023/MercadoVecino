import { Injectable } from '@angular/core';
import { getDownloadURL, getStorage, ref, uploadBytes } from 'firebase/storage';

import { firebaseApp } from '../core/firebase';

// Debe coincidir con el limite de storage.rules.
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const extensionByType: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly storage = getStorage(firebaseApp);

  // Sube la foto a orders/{ownerUid}/{id}.{ext} y devuelve su URL de descarga,
  // que es lo que se guarda en el pedido.
  async uploadImage(image: Blob, ownerUid: string): Promise<string> {
    const extension = extensionByType[image.type];
    if (!extension || image.size === 0) {
      throw new Error('INVALID_IMAGE');
    }
    if (image.size > MAX_IMAGE_BYTES) {
      throw new Error('IMAGE_TOO_LARGE');
    }

    const imageRef = ref(this.storage, `orders/${ownerUid}/${crypto.randomUUID()}.${extension}`);
    const result = await uploadBytes(imageRef, image, { contentType: image.type });
    return getDownloadURL(result.ref);
  }
}
