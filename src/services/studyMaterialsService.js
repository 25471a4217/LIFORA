/**
 * Personal PDF Study Materials storage service for LIFORA.
 * Uses IndexedDB to store real binary PDF files persistently across refreshes,
 * strictly isolated by the logged-in user's account ID (`ownerId`).
 * No dummy data is seeded.
 */

const DB_NAME = 'lifora_study_materials_db';
const DB_VERSION = 1;
const STORE_NAME = 'materials';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('ownerId', 'ownerId', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open local PDF database.'));
  });
}

export function formatFileSize(bytes) {
  const b = Number(bytes || 0);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

export function isPdfFile(file) {
  if (!file) return false;
  const type = String(file.type || '').toLowerCase();
  const name = String(file.name || '').toLowerCase();
  return type === 'application/pdf' || name.endsWith('.pdf');
}

export async function listMaterialsForUser(ownerId) {
  if (!ownerId) return [];
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('ownerId');
    const req = index.getAll(IDBKeyRange.only(String(ownerId)));
    req.onsuccess = () => {
      const rows = Array.isArray(req.result) ? req.result : [];
      rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      resolve(rows);
    };
    req.onerror = () => reject(req.error || new Error('Could not load study materials.'));
  });
}

export async function saveMaterialForUser({
  ownerId,
  file,
  name,
  subject,
  description,
  onProgress,
}) {
  if (!ownerId) throw new Error('You must be signed in to upload PDFs.');
  if (!isPdfFile(file)) throw new Error(`"${file?.name || 'File'}" is not a valid PDF file.`);

  // Read file with real progress updates via FileReader
  const buffer = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onprogress = (ev) => {
      if (ev.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(95, Math.round((ev.loaded / ev.total) * 95));
        onProgress(pct);
      }
    };
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
    reader.readAsArrayBuffer(file);
  });

  const blob = new Blob([buffer], { type: 'application/pdf' });
  const cleanName = (name || file.name.replace(/\.pdf$/i, '')).trim() || file.name;
  const record = {
    id: `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ownerId: String(ownerId),
    name: cleanName,
    originalFilename: file.name,
    subject: (subject || 'General').trim() || 'General',
    description: (description || '').trim(),
    size: file.size || blob.size,
    type: 'application/pdf',
    createdAt: new Date().toISOString(),
    blob,
  };

  const db = await openDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).add(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save PDF.'));
  });

  if (typeof onProgress === 'function') onProgress(100);
  return record;
}

export async function deleteMaterialForUser(ownerId, id) {
  if (!ownerId || !id) return false;
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const existing = getReq.result;
      if (!existing || String(existing.ownerId) !== String(ownerId)) {
        resolve(false);
        return;
      }
      store.delete(id);
    };
    getReq.onerror = () => reject(getReq.error || new Error('Failed to find PDF.'));
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error || new Error('Failed to delete PDF.'));
  });
}
