import { useState, useEffect } from "react";
import { X, Bell, BellOff, Minus, Plus } from "lucide-react";
import {
  loadNotificationSettings,
  saveNotificationSettings,
  requestNotificationPermission,
  type NotificationSettings as NS,
} from "@/lib/notifications";

interface Props {
  onClose: () => void;
}

export default function NotificationSettingsPanel({ onClose }: Props) {
  const [settings, setSettings] = useState<NS>(loadNotificationSettings);
  const [permDenied, setPermDenied] = useState(false);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "denied") {
      setPermDenied(true);
    }
  }, []);

  const toggle = async () => {
    if (!settings.enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        setPermDenied(true);
        return;
      }
    }
    const next = { ...settings, enabled: !settings.enabled };
    setSettings(next);
    saveNotificationSettings(next);
  };

  const changeQuota = (delta: number) => {
    const next = { ...settings, dailyQuota: Math.max(0, settings.dailyQuota + delta) };
    setSettings(next);
    saveNotificationSettings(next);
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-5 animate-slide-up safe-bottom">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
            <X size={18} />
          </button>
        </div>

        {/* Toggle */}
        <button
          onClick={toggle}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98] ${
            settings.enabled
              ? "bg-primary/15 border border-primary/30"
              : "bg-secondary/60 border border-border"
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            settings.enabled ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
          }`}>
            {settings.enabled ? <Bell size={20} /> : <BellOff size={20} />}
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-foreground">Daily Reminder</p>
            <p className="text-xs text-muted-foreground">
              {settings.enabled ? "You'll get a daily study nudge" : "Enable to get daily reminders"}
            </p>
          </div>
          <div className={`w-11 h-6 rounded-full transition-colors ${settings.enabled ? "bg-primary" : "bg-muted"} relative`}>
            <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-foreground transition-transform ${settings.enabled ? "left-[22px]" : "left-0.5"}`} />
          </div>
        </button>

        {permDenied && (
          <p className="text-xs text-destructive px-1">
            Notifications blocked. Enable them in your browser/device settings.
          </p>
        )}

        {/* Daily Quota */}
        {settings.enabled && (
          <div className="space-y-3">
            <label className="text-xs text-muted-foreground uppercase tracking-wider">Daily Card Goal</label>
            <div className="flex items-center justify-center gap-6">
              <button
                onClick={() => changeQuota(-5)}
                className="w-10 h-10 rounded-xl bg-secondary/60 text-foreground flex items-center justify-center active:scale-90 transition-transform"
              >
                <Minus size={16} />
              </button>
              <div className="text-center">
                <p className="text-3xl font-bold text-foreground tabular-nums">
                  {settings.dailyQuota || "∞"}
                </p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                  {settings.dailyQuota > 0 ? "cards / day" : "no limit"}
                </p>
              </div>
              <button
                onClick={() => changeQuota(5)}
                className="w-10 h-10 rounded-xl bg-secondary/60 text-foreground flex items-center justify-center active:scale-90 transition-transform"
              >
                <Plus size={16} />
              </button>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              {settings.dailyQuota > 0
                ? `You'll be reminded if you haven't reviewed ${settings.dailyQuota} cards`
                : "You'll be reminded whenever cards are due"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
