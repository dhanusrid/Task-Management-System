import { STORAGE_KEYS } from './storageKeys';
import { ensureInitialized, getUsers } from './userService';

export function login(userId, password, role) {
  ensureInitialized();
  const normalizedId = userId.trim().toLowerCase();
  const users = getUsers();

  const matchedUser = users.find((u) => u.id.toLowerCase() === normalizedId);

  if (!matchedUser) {
    return { success: false, error: 'No account found with this User ID.' };
  }

  if (matchedUser.password !== password) {
    return { success: false, error: 'Incorrect password. Please try again.' };
  }

  if (matchedUser.role !== role) {
    return {
      success: false,
      error: `This User ID is registered as ${matchedUser.role === 'MANAGER' ? 'Manager' : 'Employee'}. Please switch role.`,
    };
  }

  const { password: _pwd, ...safeUser } = matchedUser;
  const session = {
    user: safeUser,
    loggedInAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));

  return { success: true, user: safeUser };
}

export function logout() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

export function getCurrentUser() {
  ensureInitialized();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const session = JSON.parse(raw);
    return session?.user || null;
  } catch {
    return null;
  }
}
