"use client";

import { useEffect, useRef, useState } from "react";

interface UserData {
  id: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  photoUrl: string | null;
  role: string;
  createdAt: string;
}

export default function ProfilePage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => setUser(data.user));
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const res = await fetch("/api/profile/avatar", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.photoUrl && user) {
        setUser({ ...user, photoUrl: data.photoUrl + "?t=" + Date.now() });
      }
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-surface-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Profile</h1>
        <p className="mt-1 text-sm text-text-secondary">Manage your account</p>
      </div>

      {/* Avatar */}
      <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div
              onClick={() => fileRef.current?.click()}
              className="group cursor-pointer"
            >
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-brand-500/10 text-brand-500 transition-all group-hover:ring-2 group-hover:ring-brand-500/30">
                {user.photoUrl ? (
                  <img
                    src={user.photoUrl}
                    alt=""
                    className="h-20 w-20 object-cover"
                  />
                ) : (
                  <span className="text-2xl font-bold">
                    {(user.firstName || user.username || "?")[0].toUpperCase()}
                  </span>
                )}
              </div>
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/0 transition-all group-hover:bg-black/30">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  className="opacity-0 group-hover:opacity-100"
                >
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </div>
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarUpload}
            />
            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              </div>
            )}
          </div>
          <div>
            <p className="text-lg font-semibold text-text-primary">
              {user.firstName || user.username || "Anonymous"}
            </p>
            <p className="text-sm text-text-secondary">
              Click avatar to upload a photo
            </p>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-tertiary">
          Account Info
        </h2>
        <div className="space-y-4">
          <InfoRow label="Username" value={user.username || "Not set"} />
          <InfoRow label="First Name" value={user.firstName || "Not set"} />
          <InfoRow label="Last Name" value={user.lastName || "Not set"} />
          <InfoRow label="Role" value={user.role} />
          <InfoRow
            label="Joined"
            value={new Date(user.createdAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          />
        </div>
      </div>

      {/* Subscription */}
      <div className="rounded-2xl border border-border-subtle bg-surface-elevated p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-text-tertiary">
          Subscription
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-accent-lime/20 px-2 py-0.5 text-xs font-bold text-accent-lime">
                FREE
              </span>
              <span className="text-sm text-text-primary">Free Plan</span>
            </div>
            <p className="mt-1 text-xs text-text-tertiary">
              Basic extraction features
            </p>
          </div>
          <button className="rounded-xl bg-gradient-to-r from-brand-500 to-accent-pink px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-500/20 transition-all hover:scale-105 active:scale-95">
            Upgrade to Pro
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border-subtle py-2 last:border-0">
      <span className="text-sm text-text-secondary">{label}</span>
      <span className="text-sm font-medium text-text-primary">{value}</span>
    </div>
  );
}
