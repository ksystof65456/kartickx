import { X, Bell, LogOut } from "lucide-react";

interface Props {
  onOpenNotificationSettings: () => void;
  onSignOut: () => void;
  onClose: () => void;
}

export default function SettingsPanel({
  onOpenNotificationSettings,
  onSignOut,
  onClose,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-background/60 backdrop-blur-xl flex items-end sm:items-center justify-center animate-fade-in">
      <div className="w-full max-w-md liquid-glass rounded-t-3xl sm:rounded-3xl p-6 space-y-4 animate-slide-up safe-bottom">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Settings</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground active:scale-90 transition-transform">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3">
          <button
            onClick={onOpenNotificationSettings}
            className="w-full flex items-center gap-2 p-4 rounded-2xl bg-secondary/60 border border-border text-left active:scale-[0.98] transition-transform"
          >
            <Bell size={18} />
            <div>
              <p className="text-sm font-medium text-foreground">Notification Settings</p>
              <p className="text-xs text-muted-foreground">Open notification preferences panel</p>
            </div>
          </button>

          <button
            onClick={onSignOut}
            className="w-full flex items-center gap-2 p-4 rounded-2xl bg-secondary/60 border border-border text-left active:scale-[0.98] transition-transform"
          >
            <LogOut size={18} />
            <div>
              <p className="text-sm font-medium text-foreground">Sign out</p>
              <p className="text-xs text-muted-foreground">Log out from your account</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
