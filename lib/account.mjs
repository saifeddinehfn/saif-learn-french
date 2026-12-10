export const accountKey = 'saif-french-account';

export async function accountRequest(code, change) {
  const response = await fetch('/api/share/progress', {
    method: change ? 'PUT' : 'GET',
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + code, 'Content-Type': 'application/json' },
    body: change ? JSON.stringify(change) : undefined,
  });
  if (!response.ok) throw Object.assign(new Error(), { status: response.status });
  return response.json();
}

export function newCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), x => x.toString(16).padStart(2, '0')).join('');
}

// The email scopes the password-derived key to this application and identity.
// Only provisioned keys have an account to open. Passwords stay on the device.
export async function emailAccountKey(email, password) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const salt = encoder.encode('saif-learn-french/email/v1/' + email.trim().toLowerCase());
  const bytes = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, key, 256);
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
}
