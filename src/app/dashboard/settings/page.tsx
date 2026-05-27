"use client";

import { useEffect, useState } from "react";

interface UserData {
  role: string;
}

export default function SettingsPage() {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.user?.role !== "ADMIN") {
          window.location.href = "/dashboard";
        } else {
          setUser(data.user);
        }
      });
  }, []);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">Admin settings</p>
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-orange/10 text-accent-orange">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <p className="font-medium text-text-primary">Admin Panel</p>
            <p className="text-sm text-text-tertiary">
              Manage users and site settings
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-border p-12 text-center">
        <p className="text-sm text-text-secondary">
          More settings coming soon...
        </p>
      </div>
    </div>
  );
}
