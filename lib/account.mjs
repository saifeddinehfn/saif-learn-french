export const accountKey = 'saif-french-account';

export async function accountRequest(code, change) {
  const response = await fetch('/api/account', {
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
