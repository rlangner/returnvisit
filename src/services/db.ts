import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { DEFAULT_SETTINGS, type AppSettings, type Person } from '../types/models';

interface ReturnVisitDB extends DBSchema {
  people: {
    key: string;
    value: Person;
    indexes: { 'by-updated': string };
  };
  meta: {
    key: string;
    value: AppSettings;
  };
}

const DB_NAME = 'return-visit-db';
const DB_VERSION = 1;
const SETTINGS_KEY = 'app-settings';

let dbPromise: Promise<IDBPDatabase<ReturnVisitDB>> | null = null;

function getDb(): Promise<IDBPDatabase<ReturnVisitDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ReturnVisitDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('people')) {
          const store = db.createObjectStore('people', { keyPath: 'id' });
          store.createIndex('by-updated', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta');
        }
      },
    });
  }
  return dbPromise;
}

export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      const already = await navigator.storage.persisted();
      if (already) return true;
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore unsupported environments
  }
  return false;
}

export async function getAllPeople(): Promise<Person[]> {
  const db = await getDb();
  const list = await db.getAll('people');
  return list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function savePerson(person: Person): Promise<void> {
  const db = await getDb();
  await db.put('people', person);
}

export async function deletePerson(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('people', id);
}

export async function deleteManyPeople(ids: string[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('people', 'readwrite');
  for (const id of ids) {
    await tx.store.delete(id);
  }
  await tx.done;
}

export async function replaceAllPeople(people: Person[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('people', 'readwrite');
  await tx.store.clear();
  for (const person of people) {
    await tx.store.put(person);
  }
  await tx.done;
}

export async function saveManyPeople(people: Person[]): Promise<void> {
  const db = await getDb();
  const tx = db.transaction('people', 'readwrite');
  for (const person of people) {
    await tx.store.put(person);
  }
  await tx.done;
}

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const stored = await db.get('meta', SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDb();
  await db.put('meta', settings, SETTINGS_KEY);
}
