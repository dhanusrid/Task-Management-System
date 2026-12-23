import { STORAGE_KEYS } from './storageKeys';
import { SEED_USERS, SEED_TASKS } from '../utils/seedData';
import { ROLES } from '../utils/constants';

const USERS_VERSION_KEY = 'taskflow_users_version';
const CURRENT_USERS_VERSION = 'v2_25_employees';

export function ensureInitialized() {
  try {
    const alreadyInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!alreadyInitialized) {
      if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.TASKS)) {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(SEED_TASKS));
      }
      localStorage.setItem(USERS_VERSION_KEY, CURRENT_USERS_VERSION);
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      return;
    }

    // Upgrade existing LocalStorage seamlessly to include all 25 seeded employees
    // without ever resetting or deleting existing tasks.
    const usersVersion = localStorage.getItem(USERS_VERSION_KEY);
    if (usersVersion !== CURRENT_USERS_VERSION) {
      const existingRaw = localStorage.getItem(STORAGE_KEYS.USERS);
      const existingUsers = existingRaw ? JSON.parse(existingRaw) : [];
      const seedIds = new Set(SEED_USERS.map((u) => u.id));
      const customUsers = existingUsers.filter((u) => !seedIds.has(u.id));
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([...SEED_USERS, ...customUsers]));
      localStorage.setItem(USERS_VERSION_KEY, CURRENT_USERS_VERSION);

      // Refresh active session display name if an upgraded demo account is currently logged in
      const sessionRaw = localStorage.getItem(STORAGE_KEYS.SESSION);
      if (sessionRaw) {
        const session = JSON.parse(sessionRaw);
        const updatedUser = SEED_USERS.find((u) => u.id === session?.user?.id);
        if (updatedUser) {
          const { password: _pwd, ...safeUser } = updatedUser;
          localStorage.setItem(
            STORAGE_KEYS.SESSION,
            JSON.stringify({ ...session, user: safeUser })
          );
        }
      }
    }
  } catch (err) {
    console.error('Failed to initialize LocalStorage:', err);
  }
}

export function getUsers() {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getEmployees() {
  return getUsers()
    .filter((u) => u.role === ROLES.EMPLOYEE)
    .map(({ password, ...safeUser }) => safeUser);
}

export function getUserById(userId) {
  const user = getUsers().find((u) => u.id === userId);
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}
