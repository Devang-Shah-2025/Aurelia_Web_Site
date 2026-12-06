import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  actionUrl?: string;
  isRead: boolean;
  readAt?: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  expiresAt?: string;
  createdAt: string;
}

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;
}

export const useNotificationsStore = create<NotificationsState>()(
  (set, get) => ({
    notifications: [],
    unreadCount: 0,

    setNotifications: (notifications) => set({
      notifications,
      unreadCount: notifications.filter(n => !n.isRead).length,
    }),

    addNotification: (notification) => set((state) => {
      state.notifications.unshift(notification);
      if (!notification.isRead) state.unreadCount++;
    }),

    markAsRead: (id) => set((state) => {
      const notif = state.notifications.find(n => n.id === id);
      if (notif && !notif.isRead) {
        notif.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    }),

    markAllAsRead: () => set((state) => {
      state.notifications.forEach(n => { n.isRead = true; });
      state.unreadCount = 0;
    }),

    removeNotification: (id) => set((state) => {
      const index = state.notifications.findIndex(n => n.id === id);
      if (index !== -1) {
        const notif = state.notifications[index];
        if (!notif.isRead) state.unreadCount = Math.max(0, state.unreadCount - 1);
        state.notifications.splice(index, 1);
      }
    }),

    clearAll: () => set({ notifications: [], unreadCount: 0 }),
  })
);

export default useNotificationsStore;