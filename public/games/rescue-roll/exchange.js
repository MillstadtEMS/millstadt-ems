// Replaced by the offline cabinet packer. Gameplay never travels via this API.
export const manualOnly = false;

export async function exchange(data) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  let response;
  try {
    response = await fetch('/api/games/rescue-roll/pair', {
      method: 'POST',
      mode: 'same-origin',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: controller.signal,
      keepalive: data.action === 'cancel',
    });
    if (response.ok) return await response.json();
  } catch {
    // Do not surface fetch or server details to the players.
  } finally {
    clearTimeout(timeout);
  }
  if (response?.status === 429) throw new Error('Too many tries. Wait a minute, then try again.');
  if (response?.status === 410) throw new Error('That code expired or was used. Ask for a new code.');
  throw new Error('Room codes are unavailable. Ask the host for a new invite.');
}
