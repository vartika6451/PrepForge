"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  User,
  Shield,
  Bell,
  Download,
  Trash2,
  Check,
  Save
} from "lucide-react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import { useAuth } from "@/context/AuthContext";
import { getBrowserTimeZone } from "@/lib/time";

interface ProfileResponse {
  full_name?: string;
  name?: string;
  headline?: string;
  target_role?: string;
  target_companies?: string[];
  target_date?: string;
  daily_study_hours?: number;
  preferred_language?: string;
  bio?: string;
}

// Resolves to null when the session is no longer valid.
async function loadProfile(): Promise<ProfileResponse | null> {
  const res = await fetch("/api/profile");
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error("Failed to load profile");
  }
  const json = await res.json();
  return json.profile as ProfileResponse;
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, refreshUser, theme, toggleTheme, logout, isLoading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<"profile" | "preferences" | "security" | "data">("profile");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Profile Fields
  const [fullName, setFullName] = useState("");
  const [headline, setHeadline] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [targetCompanies, setTargetCompanies] = useState<string[]>([]);
  const [targetDate, setTargetDate] = useState("");
  const [dailyHours, setDailyHours] = useState(3);
  const [preferredLanguage, setPreferredLanguage] = useState("Python");
  const [bio, setBio] = useState("");

  // Notification Toggles
  const [emailNotifs] = useState(true);
  const [taskReminders, setTaskReminders] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [profileLoaded, setProfileLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const applyProfile = useCallback((p: ProfileResponse) => {
    setFullName(p.full_name || p.name || "");
    setHeadline(p.headline || "");
    setTargetRole(p.target_role || "Software Engineer");
    setTargetCompanies(p.target_companies || ["Google", "Amazon"]);
    setTargetDate(p.target_date ? p.target_date.split("T")[0] : "");
    setDailyHours(p.daily_study_hours || 3);
    setPreferredLanguage(p.preferred_language || "Python");
    setBio(p.bio || "");
    setLoadError(null);
  }, []);

  // Reloads the profile from event handlers (retry).
  const fetchProfile = useCallback(async () => {
    try {
      const p = await loadProfile();
      if (p === null) {
        router.push("/login");
        return;
      }
      applyProfile(p);
    } catch (err) {
      console.error(err);
      setLoadError("Unable to load your profile. Please try again.");
    } finally {
      setProfileLoaded(true);
    }
  }, [router, applyProfile]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    let cancelled = false;
    loadProfile()
      .then(p => {
        if (cancelled) return;
        if (p === null) {
          router.push("/login");
          return;
        }
        applyProfile(p);
      })
      .catch(err => {
        if (cancelled) return;
        console.error(err);
        setLoadError("Unable to load your profile. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setProfileLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user, authLoading, router, applyProfile]);

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          headline,
          targetRole,
          targetCompanies,
          targetDate: targetDate || null,
          dailyStudyHours: dailyHours,
          preferredLanguage,
          bio,
          timezone: getBrowserTimeZone()
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessage("Profile preferences saved successfully!");
      await refreshUser();
    } catch (err) {
      setError((err instanceof Error && err.message) || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSavePreferences() {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/profile/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          emailNotifications: emailNotifs,
          taskReminders,
          streakAlerts
        })
      });
      if (res.ok) {
        setMessage("Notification & UI preferences updated!");
      }
    } catch {
      setError("Failed to save preferences.");
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/profile/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setMessage("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError((err instanceof Error && err.message) || "Failed to change password.");
    } finally {
      setSaving(false);
    }
  }

  async function handleExportData() {
    window.location.href = "/api/profile/export";
  }

  async function handleDeleteAccount() {
    setDeleteError(null);
    if (!deletePassword) {
      setDeleteError("Enter your current password to confirm deletion.");
      return;
    }
    if (!confirm("Delete your PrepForge account and all progress? This cannot be undone.")) {
      return;
    }

    try {
      const res = await fetch("/api/profile/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword })
      });
      if (res.ok) {
        setDeletePassword("");
        await logout();
        return;
      }
      const data = await res.json().catch(() => ({}));
      setDeleteError(data.error || "Failed to delete account.");
    } catch {
      setDeleteError("Failed to delete account. Check your connection and try again.");
    }
  }

  if (authLoading || !profileLoaded) {
    return (
      <Container className="py-8 md:py-10">
      <div
        role="status"
        aria-busy="true"
        aria-label="Loading settings"
        className="space-y-6"
      >
        <Skeleton className="h-24" />
        <Skeleton className="h-10" />
        <Skeleton className="h-72" />
      </div>
      </Container>
    );
  }

  if (loadError) {
    return (
      <Container size="prose" className="py-20">
        <StateMessage
          tone="error"
          title="Unable to display settings"
          description={loadError}
          action={
            <Button
              type="button"
              onClick={() => void fetchProfile()}
              size="sm"
            >
              Retry
            </Button>
          }
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 md:py-10">
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Header */}
      <PageHeader
        eyebrow="Account"
        title="Account & Preparation Settings"
        description="Manage your personal profile, target goals, security credentials, and export your study history."
        actions={
          <Button href="/analytics" variant="secondary" size="sm">
            Analytics
          </Button>
        }
      />

      {message && (
        <div role="status" className="p-3.5 rounded-xl bg-surface-secondary border border-border text-xs text-status-success flex items-center gap-2">
          <Check className="w-4 h-4 text-status-success" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-surface-secondary border border-border text-xs text-status-danger">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 border-b border-border pb-2 sm:flex sm:items-center">
        {[
          { id: "profile", label: "Profile & Targets", icon: User },
          { id: "preferences", label: "Preferences & Theme", icon: Bell },
          { id: "security", label: "Security & Password", icon: Shield },
          { id: "data", label: "Data & Privacy", icon: Download }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => {
                setActiveTab(tab.id as typeof activeTab);
                setMessage(null);
                setError(null);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition flex min-w-0 items-center justify-center gap-1.5 sm:justify-start ${
                activeTab === tab.id
                  ? "bg-accent text-accent-text shadow-card"
                  : "bg-surface text-body hover:text-heading"
              }`}
            >
              <Icon aria-hidden="true" className="w-3.5 h-3.5" />
              <span className="min-w-0 truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Profile Form */}
      {activeTab === "profile" && (
        <form onSubmit={handleSaveProfile} className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-field-1" className="block text-xs font-medium text-body mb-1.5">Full Name</label>
              <input
                id="settings-field-1"
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="settings-field-2" className="block text-xs font-medium text-body mb-1.5">Target Engineering Role</label>
              <input
                id="settings-field-2"
                type="text"
                value={targetRole}
                onChange={e => setTargetRole(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="settings-field-3" className="block text-xs font-medium text-body mb-1.5">Target Placement / Interview Date</label>
              <input
                id="settings-field-3"
                type="date"
                value={targetDate}
                onChange={e => setTargetDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="settings-field-4" className="block text-xs font-medium text-body mb-1.5">Daily Study Commitment (Hours)</label>
              <input
                id="settings-field-4"
                type="number"
                min={1}
                max={12}
                value={dailyHours}
                onChange={e => setDailyHours(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="settings-field-5" className="block text-xs font-medium text-body mb-1.5">Primary Language</label>
              <select
                id="settings-field-5"
                value={preferredLanguage}
                onChange={e => setPreferredLanguage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              >
                <option value="Python">Python</option>
                <option value="Java">Java</option>
                <option value="C++">C++</option>
                <option value="JavaScript">JavaScript</option>
              </select>
            </div>

            <div>
              <label htmlFor="settings-field-6" className="block text-xs font-medium text-body mb-1.5">Headline</label>
              <input
                id="settings-field-6"
                type="text"
                value={headline}
                onChange={e => setHeadline(e.target.value)}
                placeholder="Aspiring Backend Engineer | System Design Enthusiast"
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="settings-field-7" className="block text-xs font-medium text-body mb-1.5">Bio</label>
            <textarea
              id="settings-field-7"
              rows={3}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder="Tell us about your background and preparation targets..."
              className="w-full p-3 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent resize-none"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-text text-xs font-semibold flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save Profile"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Preferences Tab */}
      {activeTab === "preferences" && (
        <div className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-surface-secondary">
              <div>
                <div className="text-xs font-semibold text-heading">Visual Theme</div>
                <div className="text-[11px] text-body">Toggle between Dark Mode and Light Mode</div>
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="px-3.5 py-1.5 rounded-xl border border-border bg-surface-secondary text-xs font-semibold text-heading"
              >
                Current: <span className="capitalize text-accent-hover">{theme}</span>
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-surface-secondary">
              <div>
                <div className="text-xs font-semibold text-heading">Task Reminders</div>
                <div className="text-[11px] text-body">In-app notifications when scheduled tasks are due</div>
              </div>
              <input
                type="checkbox"
                aria-label="Task reminders"
                checked={taskReminders}
                onChange={e => setTaskReminders(e.target.checked)}
                className="w-4 h-4 rounded text-accent-hover"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-surface-secondary">
              <div>
                <div className="text-xs font-semibold text-heading">Streak Milestone Alerts</div>
                <div className="text-[11px] text-body">Celebration popups for 7, 14, and 30-day consistency streaks</div>
              </div>
              <input
                type="checkbox"
                aria-label="Streak milestone alerts"
                checked={streakAlerts}
                onChange={e => setStreakAlerts(e.target.checked)}
                className="w-4 h-4 rounded text-accent-hover"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSavePreferences}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-accent-text text-xs font-semibold"
            >
              Save Preferences
            </button>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === "security" && (
        <form onSubmit={handleChangePassword} className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-4 max-w-md">
          <h3 className="text-sm font-bold text-heading mb-2">Change Account Password</h3>
          <div>
            <label htmlFor="settings-field-8" className="block text-xs font-medium text-body mb-1">Current Password</label>
            <input
              id="settings-field-8"
              type="password"
              required
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="settings-field-9" className="block text-xs font-medium text-body mb-1">New Password (8+ chars, Uppercase, Number)</label>
            <input
              id="settings-field-9"
              type="password"
              required
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label htmlFor="settings-field-10" className="block text-xs font-medium text-body mb-1">Confirm New Password</label>
            <input
              id="settings-field-10"
              type="password"
              required
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-surface-secondary text-xs text-heading focus:outline-none focus:border-accent"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-accent-text text-xs font-semibold mt-2"
          >
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      )}

      {/* Data & Privacy Tab */}
      {activeTab === "data" && (
        <div className="p-6 rounded-card border border-border bg-surface shadow-sm space-y-6">
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-border bg-surface-secondary flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-heading">Export Personal Preparation Data</div>
                <div className="text-[11px] text-body">Download all your solved problems, calendar logs, and notes as JSON</div>
              </div>
              <button
                type="button"
                onClick={handleExportData}
                className="px-4 py-2 rounded-xl bg-surface-secondary hover:bg-border-subtle text-heading text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            </div>

            <div className="p-4 rounded-xl border border-border bg-surface-secondary flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-status-danger">Delete Account & Progress</div>
                <div className="text-[11px] text-status-danger">Permanently erase your account, calendar history, and solved progress</div>
                <label htmlFor="delete-password" className="block text-[11px] text-status-danger">
                  Current password
                </label>
                <input
                  id="delete-password"
                  type="password"
                  autoComplete="current-password"
                  value={deletePassword}
                  onChange={e => setDeletePassword(e.target.value)}
                  className="w-full sm:w-64 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs text-heading focus:outline-none focus:border-status-danger"
                />
                {deleteError && (
                  <p role="alert" className="text-[11px] text-status-danger">
                    {deleteError}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="px-4 py-2 rounded-xl bg-status-danger  text-accent-text text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Account</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </Container>
  );
}
