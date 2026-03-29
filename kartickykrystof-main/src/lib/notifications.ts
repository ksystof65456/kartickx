const SETTINGS_KEY = "flashcards_notification_settings";

export interface NotificationSettings {
  enabled: boolean;
  dailyQuota: number; // 0 = no quota, just remind
  lastNotified: number;
}

export function loadNotificationSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : { enabled: false, dailyQuota: 0, lastNotified: 0 };
  } catch {
    return { enabled: false, dailyQuota: 0, lastNotified: 0 };
  }
}

export function saveNotificationSettings(settings: NotificationSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  const result = await Notification.requestPermission();
  return result === "granted";
}

export function scheduleDaily(settings: NotificationSettings, dueCount: number): void {
  if (!settings.enabled || !("Notification" in window) || Notification.permission !== "granted") return;

  const now = Date.now();
  const lastDate = new Date(settings.lastNotified).toDateString();
  const todayDate = new Date(now).toDateString();

  // Already notified today
  if (lastDate === todayDate) return;

  const quotaMsg = settings.dailyQuota > 0
    ? `You have ${dueCount} cards due. Daily goal: ${settings.dailyQuota} cards.`
    : `You have ${dueCount} cards due for review.`;

  if (dueCount > 0) {
    new Notification("📚 Time to study!", { body: quotaMsg, icon: "/pwa-192.png" });
    settings.lastNotified = now;
    saveNotificationSettings(settings);
  }
}
