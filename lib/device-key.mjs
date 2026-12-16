// Local to this browser profile. Same-origin scripts can still use the key.
async function record(mode, operation) {
  const db = await new Promise((resolve, reject) => {
    const request = indexedDB.open("saif-openai", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("settings");
    request.onsuccess = () => resolve(request.result);
    request.onerror = request.onblocked = () => reject(new Error("Stockage indisponible"));
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("settings", mode);
      const result = operation(tx.objectStore("settings"));
      tx.oncomplete = () => resolve(result.result);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}

export async function saveDeviceKey(value) {
  if (!value) return record("readwrite", store => store.delete("openai"));
  const key = await crypto.subtle.generateKey({name:"AES-GCM", length:256}, false, ["encrypt","decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({name:"AES-GCM", iv}, key, new TextEncoder().encode(value));
  await record("readwrite", store => store.put({key, iv, data}, "openai"));
}

export async function readDeviceKey() {
  const entry = await record("readonly", store => store.get("openai"));
  if (!entry) return "";
  const plain = await crypto.subtle.decrypt({name:"AES-GCM", iv:entry.iv}, entry.key, entry.data);
  return new TextDecoder().decode(plain);
}
