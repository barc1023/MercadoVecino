import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import { type Firestore, Timestamp, doc, setDoc } from 'firebase/firestore';
import { type FirebaseStorage, deleteObject, getBytes, ref, uploadBytes } from 'firebase/storage';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';

// Pruebas de storage.rules contra los emuladores de Storage y Firestore.
// Firestore hace falta porque la regla de lectura consulta el rol del usuario.

const CLIENTE = { uid: 'cliente-1', email: 'cliente@prueba.com' };
const OTRO_CLIENTE = { uid: 'cliente-2', email: 'otro@prueba.com' };
const COMERCIANTE = { uid: 'comerciante-1', email: 'comerciante@prueba.com' };

const FOTO = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
const JPEG = { contentType: 'image/jpeg' };
const RUTA_CLIENTE = `orders/${CLIENTE.uid}/foto.jpg`;

let env: RulesTestEnvironment;

function storageAs(user: { uid: string; email: string }): FirebaseStorage {
  return env.authenticatedContext(user.uid, { email: user.email }).storage() as unknown as FirebaseStorage;
}

function anonymousStorage(): FirebaseStorage {
  return env.unauthenticatedContext().storage() as unknown as FirebaseStorage;
}

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-mercadovecino',
    firestore: { rules: readFileSync(resolve(process.cwd(), 'firestore.rules'), 'utf8') },
    storage: { rules: readFileSync(resolve(process.cwd(), 'storage.rules'), 'utf8') },
  });
});

afterAll(async () => {
  await env.cleanup();
});

beforeEach(async () => {
  await env.clearStorage();
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore() as unknown as Firestore;
    const perfil = (role: string) => ({ fullName: 'Prueba', email: 'x@prueba.com', role, createdAt: Timestamp.now() });
    await setDoc(doc(db, 'users', CLIENTE.uid), perfil('cliente'));
    await setDoc(doc(db, 'users', OTRO_CLIENTE.uid), perfil('cliente'));
    await setDoc(doc(db, 'users', COMERCIANTE.uid), perfil('comerciante'));

    const storage = context.storage() as unknown as FirebaseStorage;
    await uploadBytes(ref(storage, RUTA_CLIENTE), FOTO, JPEG);
  });
});

describe('storage: subir fotos de pedidos (MER-37)', () => {
  it('el cliente sube una foto JPG en su carpeta', async () => {
    await assertSucceeds(uploadBytes(ref(storageAs(CLIENTE), `orders/${CLIENTE.uid}/nueva.jpg`), FOTO, JPEG));
  });

  it('acepta PNG y WEBP', async () => {
    const storage = storageAs(CLIENTE);
    await assertSucceeds(uploadBytes(ref(storage, `orders/${CLIENTE.uid}/a.png`), FOTO, { contentType: 'image/png' }));
    await assertSucceeds(
      uploadBytes(ref(storage, `orders/${CLIENTE.uid}/b.webp`), FOTO, { contentType: 'image/webp' }),
    );
  });

  it('sin sesion no se puede subir', async () => {
    await assertFails(uploadBytes(ref(anonymousStorage(), `orders/${CLIENTE.uid}/nueva.jpg`), FOTO, JPEG));
  });

  it('no se puede subir en la carpeta de otro usuario', async () => {
    await assertFails(uploadBytes(ref(storageAs(OTRO_CLIENTE), `orders/${CLIENTE.uid}/nueva.jpg`), FOTO, JPEG));
  });

  it('rechaza archivos que no son imagen', async () => {
    await assertFails(
      uploadBytes(ref(storageAs(CLIENTE), `orders/${CLIENTE.uid}/doc.pdf`), FOTO, {
        contentType: 'application/pdf',
      }),
    );
  });

  it('rechaza fotos de mas de 5 MB', async () => {
    const grande = new Uint8Array(5 * 1024 * 1024 + 1);
    await assertFails(uploadBytes(ref(storageAs(CLIENTE), `orders/${CLIENTE.uid}/grande.jpg`), grande, JPEG));
  });

  it('no se puede reemplazar una foto ya subida', async () => {
    await assertFails(uploadBytes(ref(storageAs(CLIENTE), RUTA_CLIENTE), FOTO, JPEG));
  });

  it('no se puede subir fuera de orders/', async () => {
    await assertFails(uploadBytes(ref(storageAs(CLIENTE), `otros/${CLIENTE.uid}/foto.jpg`), FOTO, JPEG));
  });
});

describe('storage: ver y borrar fotos de pedidos (MER-37)', () => {
  it('el dueno ve su foto', async () => {
    await assertSucceeds(getBytes(ref(storageAs(CLIENTE), RUTA_CLIENTE)));
  });

  it('el comerciante ve la foto de cualquier pedido', async () => {
    await assertSucceeds(getBytes(ref(storageAs(COMERCIANTE), RUTA_CLIENTE)));
  });

  it('otro cliente no ve la foto', async () => {
    await assertFails(getBytes(ref(storageAs(OTRO_CLIENTE), RUTA_CLIENTE)));
  });

  it('sin sesion no se ve la foto', async () => {
    await assertFails(getBytes(ref(anonymousStorage(), RUTA_CLIENTE)));
  });

  it('el dueno puede borrar su foto', async () => {
    await assertSucceeds(deleteObject(ref(storageAs(CLIENTE), RUTA_CLIENTE)));
  });

  it('el comerciante no puede borrar la foto del cliente', async () => {
    await assertFails(deleteObject(ref(storageAs(COMERCIANTE), RUTA_CLIENTE)));
  });
});
