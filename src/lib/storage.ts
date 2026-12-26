export const STORAGE_KEYS = {
  ACCOUNTS: 'bluemarq_nhg_rbac_accounts_v1',
  CURRENT_USER_ID: 'bluemarq_nhg_current_user_id_v1',
  UNIT_RATES: 'bluemarq_nhg_unit_rates_v1',
  BOQ_CHAPTERS: 'bluemarq_nhg_boq_chapters_v1',
  NORM_DISCREPANCIES: 'bluemarq_nhg_norm_discrepancies_v1',
  SYNC_LOGS: 'bluemarq_nhg_sync_logs_v1'
} as const;

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAllAppStorage(): void {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors
  }
}
