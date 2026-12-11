const enabledKey = (userId: string) => `ftracking:auto-backup:enabled:${userId}`;
const lastBackupKey = (userId: string) => `ftracking:auto-backup:last:${userId}`;
const lastRestoreKey = (userId: string) => `ftracking:restore:last:${userId}`;

const colomboDate = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());

export const automaticBackupEnabled = (userId: string) =>
  typeof localStorage !== 'undefined' && localStorage.getItem(enabledKey(userId)) === 'true';

export const getLastBackupDate = (userId: string) => localStorage.getItem(lastBackupKey(userId));
export const getLastRestoreDate = (userId: string) => localStorage.getItem(lastRestoreKey(userId));
export const markBackupComplete = (userId: string, date = colomboDate()) => localStorage.setItem(lastBackupKey(userId), date);
export const markRestoreComplete = (userId: string, date = colomboDate()) => localStorage.setItem(lastRestoreKey(userId), date);

export const setAutomaticBackup = (userId: string, enabled: boolean) => {
  localStorage.setItem(enabledKey(userId), enabled ? 'true' : 'false');
  window.dispatchEvent(new CustomEvent('ftracking:auto-backup-setting-changed', { detail: { userId } }));
};

export function startAutomaticBackup(userId: string) {
  if (!userId || typeof window === 'undefined') return;
  let running = false;
  const makeBackup = async () => {
    if (running || !automaticBackupEnabled(userId)) return;
    const date = colomboDate();
    if (localStorage.getItem(lastBackupKey(userId)) === date) return;
    running = true;
    try {
      const response = await fetch('/api/export?type=all', { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw new Error('Backup download failed.');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = `ftracking-backup-${date}.json`;
      link.style.display = 'none';
      document.body.append(link);
      link.click();
      link.remove();
      markBackupComplete(userId, date);
      window.dispatchEvent(new CustomEvent('ftracking:auto-backup-result', { detail: { ok: true, date } }));
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (error) {
      window.dispatchEvent(new CustomEvent('ftracking:auto-backup-result', { detail: { ok: false, message: error instanceof Error ? error.message : 'Backup failed.' } }));
    } finally {
      running = false;
    }
  };
  window.addEventListener('ftracking:auto-backup-setting-changed', (event) => {
    if ((event as CustomEvent).detail?.userId === userId) void makeBackup();
  });
  if (automaticBackupEnabled(userId)) window.setTimeout(() => void makeBackup(), 2500);
}
