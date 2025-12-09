export const onlineUsers = new Map<string, Set<string>>();

export function addOnline(userId: string, socketId: string) {
  let set = onlineUsers.get(userId);
  if (!set) {
    set = new Set();
    onlineUsers.set(userId, set);
  }
  set.add(socketId);
}

export function removeOnline(userId: string, socketId: string) {
  const set = onlineUsers.get(userId);
  if (set) {
    set.delete(socketId);
    if (set.size === 0) onlineUsers.delete(userId);
  }
}

export function isOnline(userId: string): boolean {
  return onlineUsers.has(userId);
}
