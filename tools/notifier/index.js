// Envía un push al cliente cuando cambia el estado de su pedido.
// Corre en una computadora (no en la app) y solo avisa mientras está encendido.
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getMessaging } = require('firebase-admin/messaging');

// Clave privada: NUNCA se sube al repositorio.
initializeApp({ credential: cert(require('./serviceAccountKey.json')) });
const db = getFirestore();

const STATUS_LABEL = {
  preparing: 'Preparando',
  on_the_way: 'En camino',
  delivered: 'Entregado',
};

const DEAD_TOKEN_CODES = ['messaging/registration-token-not-registered', 'messaging/invalid-registration-token'];

// Último estado conocido de cada pedido.
const lastStatus = new Map();
let ready = false;

async function notify(orderId, order) {
  const snapshot = await db.collection(`users/${order.ownerUid}/notificationTokens`).get();
  if (snapshot.empty) {
    console.log(`Pedido ${orderId}: el cliente no tiene dispositivos registrados.`);
    return;
  }

  const response = await getMessaging().sendEachForMulticast({
    tokens: snapshot.docs.map((item) => item.get('token')),
    notification: {
      title: 'Tu pedido cambió de estado',
      body: `${order.productName}: ${STATUS_LABEL[order.status]}`,
    },
    data: { orderId },
    android: { priority: 'high' },
  });

  // Borra los tokens que ya no sirven (app desinstalada, token renovado).
  const dead = snapshot.docs.filter((item, index) => DEAD_TOKEN_CODES.includes(response.responses[index].error?.code));
  await Promise.all(dead.map((item) => item.ref.delete()));

  console.log(`Pedido ${orderId} (${order.status}): enviados ${response.successCount}, fallidos ${response.failureCount}`);
}

db.collection('orders').onSnapshot(
  (snapshot) => {
    for (const change of snapshot.docChanges()) {
      const { id } = change.doc;
      const order = change.doc.data();
      const previous = lastStatus.get(id);
      lastStatus.set(id, order.status);

      // La primera lectura solo memoriza: no reenvía avisos antiguos.
      if (!ready || change.type !== 'modified') continue;
      if (previous === order.status || !STATUS_LABEL[order.status]) continue;

      notify(id, order).catch((error) => console.error(`Pedido ${id}:`, error));
    }
    if (!ready) {
      ready = true;
      console.log(`Escuchando cambios en ${lastStatus.size} pedidos. Ctrl+C para detener.`);
    }
  },
  (error) => {
    console.error('Se perdió la conexión con Firestore:', error);
    process.exit(1);
  },
);
