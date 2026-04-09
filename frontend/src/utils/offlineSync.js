import { openDB } from 'idb';

const DB_NAME = 'RESQAI_DB';
const STORE_NAME = 'offlineIncidents';

const initDB = async () => {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
};

export const saveIncidentOffline = async (incident) => {
  const db = await initDB();
  await db.put(STORE_NAME, { ...incident, timestamp: Date.now() });
  
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    const swRegistration = await navigator.serviceWorker.ready;
    swRegistration.sync.register('sync-incidents');
  }
};

export const getOfflineIncidents = async () => {
  const db = await initDB();
  return db.getAll(STORE_NAME);
};

export const removeOfflineIncident = async (id) => {
  const db = await initDB();
  await db.delete(STORE_NAME, id);
};
