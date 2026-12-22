// Keep explicitly generated recordings out of the shared progress document.
async function localRecording(text, blob) {
  const db = await new Promise((resolve, reject) => {
    const open = indexedDB.open("saif-french-voice", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("pronunciations");
    open.onsuccess = () => resolve(open.result);
    open.onerror = open.onblocked = () => reject(new Error("Stockage indisponible"));
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("pronunciations", blob === undefined ? "readonly" : "readwrite");
      const store = tx.objectStore("pronunciations");
      const operation = blob === null ? store.delete(text) : blob ? store.put(blob, text) : store.get(text);
      tx.oncomplete = () => resolve(operation.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

// Playback speed and repeats are applied by the player, not by Gemini.
export function recordingKey(text, turns, direction = "") {
  const source = turns ? "scene-v1:" + JSON.stringify(turns) : text.trim();
  return direction ? JSON.stringify(["delivery-v1", source, direction]) : source;
}

export function createRecordings(storage = localRecording) {
  const memory = new Map(), pending = new Map();
  let epoch = 0;
  function remember(key, result, version) {
    if (version === epoch && result.blob.size <= 6_000_000) {
      if (memory.size >= 12) memory.delete(memory.keys().next().value);
      memory.set(key, result);
    }
    return result;
  }
  async function readOrGenerate(key, generate, item, version) {
    const old = await storage(key).catch(() => null);
    if (old?.size) return remember(key, { blob: old, saved: true }, version);
    if (!item.current()) return {};
    const blob = await generate();
    let saved = true;
    try { await storage(key, blob); } catch { saved = false; }
    return remember(key, { blob, saved }, version);
  }
  return {
    get(key, generate, current = () => true) {
      if (memory.has(key)) return Promise.resolve(memory.get(key));
      const previous = pending.get(key);
      if (previous) {
        previous.current = current;
        return previous.promise;
      }
      const version = epoch;
      const item = { current };
      const run = () => readOrGenerate(key, generate, item, version);
      // Coordinate tabs on the same origin before checking IndexedDB.
      const locks = globalThis.navigator?.locks;
      item.promise = (locks ? locks.request("saif-audio:" + key, run) : run())
        .finally(() => { if (pending.get(key) === item) pending.delete(key); });
      pending.set(key, item);
      return item.promise;
    },
    remove(key) {
      memory.delete(key);
      void storage(key, null).catch(() => {});
    },
    clear() {
      epoch++;
      pending.clear();
      memory.clear();
    },
  };
}
