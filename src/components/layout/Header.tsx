"use client";

import React, { useState, useEffect, useRef, useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Flame,
  Search,
  Menu,
  X,
  Bell,
  Settings,
  LogOut,
  Calendar,
  LayoutDashboard,
  ChevronDown,
  ArrowUpRight,
  User
} from "lucide-react";
import { SearchModal } from "./SearchModal";
import { useAuth } from "@/context/AuthContext";
import {
  PRIMARY_NAV_SIGNED_IN,
  PRIMARY_NAV_SIGNED_OUT,
  SECONDARY_NAV_SIGNED_IN,
  SECONDARY_NAV_SIGNED_OUT,
  isNavActive
} from "@/lib/navigation";

export function Header() {
  const pathname = usePathname();
  const { user, profile, notifications, unreadCount, markAllNotificationsRead, logout } =
    useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const moreRef = useRef<HTMLDivElement>(null);
  const moreTriggerRef = useRef<HTMLButtonElement>(null);
  const moreMenuId = useId();
  const drawerId = useId();
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const notifDropdownRef = useRef<HTMLDivElement>(null);
  const userTriggerRef = useRef<HTMLButtonElement>(null);
  const notifTriggerRef = useRef<HTMLButtonElement>(null);
  const userMenuId = useId();
  const notifMenuId = useId();

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target as Node)) {
        setNotifDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Search shortcut (Cmd/Ctrl+K) and Escape to close open overlays
  useEffect(() => {
    const handleToggle = () => setSearchModalOpen(prev => !prev);
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen(prev => !prev);
      } else if (e.key === "Escape") {
        const active = document.activeElement;
        if (moreRef.current?.contains(active)) {
          moreTriggerRef.current?.focus();
        } else if (userDropdownRef.current?.contains(active)) {
          userTriggerRef.current?.focus();
        } else if (notifDropdownRef.current?.contains(active)) {
          notifTriggerRef.current?.focus();
        }
        setSearchModalOpen(false);
        setUserDropdownOpen(false);
        setNotifDropdownOpen(false);
        setMoreOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("toggle-search-modal", handleToggle);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("toggle-search-modal", handleToggle);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setNotifDropdownOpen(false);
    setMoreOpen(false);
  }

  const primaryItems = user ? PRIMARY_NAV_SIGNED_IN : PRIMARY_NAV_SIGNED_OUT;
  // Profile lives in the avatar menu on desktop; the mobile drawer keeps the full list.
  const desktopPrimaryItems = primaryItems.filter(item => item.href !== "/profile");
  const secondaryItems = user ? SECONDARY_NAV_SIGNED_IN : SECONDARY_NAV_SIGNED_OUT;
  const secondaryActive = secondaryItems.some(item => isNavActive(pathname, item.href));

  // The intro page is a full-screen brand moment without site chrome.
  if (pathname === "/welcome") return null;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-nav/95 backdrop-blur-md text-heading shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-4 xl:gap-6 min-w-0">
            <Link href={user ? "/dashboard" : "/"} className="flex shrink-0 items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-control flex items-center justify-center text-accent-text bg-accent shadow-sm">
                <Flame className="w-5 h-5 text-accent-text" aria-hidden="true" />
              </div>
              <div>
                <span className="text-lg font-bold tracking-tight text-heading flex items-center whitespace-nowrap">
                  Prep
                  <span className="text-accent-hover">Forge</span>
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden xl:flex items-center gap-1 ml-2" aria-label="Main">
              {desktopPrimaryItems.map(item => {
                const isActive = isNavActive(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`px-2.5 py-2 rounded-control text-xs font-medium whitespace-nowrap transition-colors motion-reduce:transition-none ${
                      isActive
                        ? "text-heading bg-surface font-semibold shadow-xs ring-1 ring-border"
                        : "text-body hover:text-heading hover:bg-surface-secondary/60"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div
                className="relative"
                ref={moreRef}
                onBlur={(e) => {
                  const next = e.relatedTarget as Node | null;
                  if (next && !e.currentTarget.contains(next)) setMoreOpen(false);
                }}
              >
                <button
                  ref={moreTriggerRef}
                  type="button"
                  data-testid="more-menu-button"
                  onClick={() => setMoreOpen(!moreOpen)}
                  aria-expanded={moreOpen}
                  aria-controls={moreMenuId}
                  className={`flex items-center gap-1 px-2.5 py-2 rounded-control text-xs font-medium whitespace-nowrap transition-colors motion-reduce:transition-none ${
                    secondaryActive
                      ? "bg-surface text-heading font-semibold ring-1 ring-border"
                      : "text-body hover:text-heading hover:bg-surface-secondary/60"
                  }`}
                >
                  <span>More</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform motion-reduce:transition-none ${moreOpen ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                {moreOpen && (
                  <ul
                    id={moreMenuId}
                    className="absolute left-0 mt-2 w-52 rounded-card border border-border bg-surface shadow-card-hover p-2 z-50"
                  >
                    {secondaryItems.map(item => {
                      const isActive = isNavActive(pathname, item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`block px-3 py-2 rounded-control text-sm transition-colors ${
                              isActive
                                ? "text-accent-text bg-accent font-semibold"
                                : "text-heading hover:bg-surface-secondary/60"
                            }`}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {/* Quick Search */}
            <button
              onClick={() => setSearchModalOpen(true)}
              type="button"
              aria-label="Open search"
              className="flex shrink-0 items-center gap-2 px-2.5 py-1.5 rounded-control min-h-10 min-w-10 justify-center whitespace-nowrap text-sm border border-border bg-surface text-body hover:text-heading hover:border-heading/40 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span className="hidden 2xl:inline whitespace-nowrap">Search PrepForge...</span>
              <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap bg-surface-secondary text-heading border border-border">
                ⌘K
              </kbd>
            </button>

            {/* External Resource Link */}
            <a
              href="https://github.com/topics/interview-preparation"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden 2xl:inline-flex items-center gap-1 px-3 py-1.5 rounded-control text-xs font-medium border border-border bg-surface text-heading hover:bg-surface-secondary transition"
            >
              <span>Resources</span>
              <ArrowUpRight className="w-3 h-3 text-body" />
            </a>

            {user ? (
              <>
                {/* Notifications Dropdown */}
                <div className="relative" ref={notifDropdownRef}>
                  <button
                    ref={notifTriggerRef}
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    type="button"
                    aria-label="Notifications"
                    aria-expanded={notifDropdownOpen}
                    aria-haspopup="true"
                    aria-controls={notifMenuId}
                    className="relative p-2 rounded-control text-body hover:text-heading hover:bg-surface-secondary transition"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-accent" aria-hidden="true" />
                    )}
                  </button>

                  {notifDropdownOpen && (
                    <div id={notifMenuId} className="absolute right-0 mt-2 w-80 sm:w-96 rounded-card border border-border bg-surface shadow-card-hover p-4 z-50 animate-in fade-in-50 zoom-in-95">
                      <div className="flex items-center justify-between pb-3 border-b border-border">
                        <span className="text-sm font-semibold text-heading">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllNotificationsRead}
                            className="text-xs font-medium text-accent-hover hover:text-heading"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="mt-2 max-h-72 overflow-y-auto space-y-2">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-xs text-body">
                            No notifications right now. Keep up the great work!
                          </div>
                        ) : (
                          notifications.map(n => (
                            <Link
                              key={n.id}
                              href={n.link_url || "/dashboard"}
                              className={`block p-2.5 rounded-control border transition text-xs ${
                                n.is_read
                                  ? "bg-surface/60 border-border/60 text-body"
                                  : "bg-accent/10 border-accent/30 text-heading"
                              }`}
                            >
                              <div className="font-medium text-heading">{n.title}</div>
                              <div className="text-[11px] text-body mt-0.5">{n.message}</div>
                            </Link>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Menu Dropdown */}
                <div className="relative" ref={userDropdownRef}>
                  <button
                    ref={userTriggerRef}
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    type="button"
                    aria-label="Account menu"
                    data-testid="user-menu-button"
                    aria-expanded={userDropdownOpen}
                    aria-haspopup="true"
                    aria-controls={userMenuId}
                    className="flex items-center gap-2 p-1 pl-2 pr-2.5 whitespace-nowrap rounded-control border border-border bg-surface hover:border-heading/40 transition"
                  >
                    <div className="w-6 h-6 rounded-full bg-accent flex items-center justify-center text-xs font-bold text-accent-text uppercase">
                      {user.name ? user.name[0] : "U"}
                    </div>
                    <span className="text-xs font-medium text-heading max-w-[100px] truncate hidden sm:inline">
                      {user.name.split(" ")[0]}
                    </span>
                  </button>

                  {userDropdownOpen && (
                    <div id={userMenuId} className="absolute right-0 mt-2 w-56 rounded-card border border-border bg-surface shadow-card-hover p-2 z-50 animate-in fade-in-50 zoom-in-95">
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <div className="text-xs font-semibold text-heading truncate">{user.name}</div>
                        <div className="text-[11px] text-body truncate">{user.email}</div>
                        {profile?.target_role && (
                          <div className="mt-1 inline-block px-1.5 py-0.5 rounded bg-accent/10 border border-accent/30 text-[10px] text-accent tabular-nums">
                            {profile.target_role}
                          </div>
                        )}
                      </div>

                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2 px-3 py-2 rounded-control text-xs text-heading hover:text-heading hover:bg-surface-secondary/60 transition"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-accent" />
                        <span>Dashboard</span>
                      </Link>

                      <Link
                        href="/calendar"
                        className="flex items-center gap-2 px-3 py-2 rounded-control text-xs text-heading hover:text-heading hover:bg-surface-secondary/60 transition"
                      >
                        <Calendar className="w-3.5 h-3.5 text-accent" />
                        <span>Preparation Calendar</span>
                      </Link>

                      <Link
                        href="/profile"
                        className="flex items-center gap-2 px-3 py-2 rounded-control text-xs text-heading hover:text-heading hover:bg-surface-secondary/60 transition"
                      >
                        <User className="w-3.5 h-3.5 text-accent" />
                        <span>Profile</span>
                      </Link>

                      <Link
                        href="/settings"
                        className="flex items-center gap-2 px-3 py-2 rounded-control text-xs text-heading hover:text-heading hover:bg-surface-secondary/60 transition"
                      >
                        <Settings className="w-3.5 h-3.5 text-body" />
                        <span>Profile & Settings</span>
                      </Link>

                      <div className="my-1 border-t border-border" />

                      <button
                        onClick={logout}
                        type="button"
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-control text-xs text-status-danger hover:bg-status-danger/10 transition"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="hidden sm:inline-flex px-3 py-2 rounded-control text-sm font-medium whitespace-nowrap text-heading hover:bg-surface-secondary/60 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center px-3 sm:px-4 py-2 rounded-control text-xs sm:text-sm font-semibold whitespace-nowrap text-accent-text bg-accent hover:bg-accent-hover transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              type="button"
              aria-label="Toggle navigation menu"
              data-testid="mobile-menu-button"
              aria-expanded={mobileMenuOpen}
              aria-controls={drawerId}
              className="xl:hidden inline-flex items-center justify-center min-h-11 min-w-11 p-2 rounded-control text-heading hover:bg-surface-secondary transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id={drawerId}
            aria-label="Mobile"
            className="xl:hidden border-b border-border bg-nav px-4 pt-2 pb-6 max-h-[calc(100dvh-4rem)] overflow-y-auto animate-in slide-in-from-top-2 duration-150"
          >
            <ul className="space-y-1">
              {primaryItems.map(item => {
                const isActive = isNavActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center min-h-11 px-3 rounded-control text-sm font-medium transition ${
                        isActive
                          ? "text-heading bg-surface font-semibold ring-1 ring-border"
                          : "text-body hover:bg-surface-secondary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 pt-3 border-t border-border">
              <h2 className="px-3 pb-1 text-[11px] tabular-nums uppercase tracking-wider text-body">More</h2>
              <ul className="space-y-1">
                {secondaryItems.map(item => {
                  const isActive = isNavActive(pathname, item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center min-h-11 px-3 rounded-control text-sm font-medium transition ${
                          isActive
                            ? "text-heading bg-surface font-semibold ring-1 ring-border"
                            : "text-body hover:bg-surface-secondary"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <a
                    href="https://github.com/topics/interview-preparation"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 min-h-11 px-3 rounded-control text-sm font-medium text-heading hover:bg-surface-secondary transition"
                  >
                    <span>Resources</span>
                    <ArrowUpRight className="w-3 h-3 text-body" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            {!user && (
              <div className="mt-3 pt-4 border-t border-border grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="flex items-center justify-center min-h-11 rounded-control text-sm font-medium text-heading bg-surface border border-border"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="flex items-center justify-center min-h-11 rounded-control text-sm font-semibold text-accent-text bg-accent hover:bg-accent-hover"
                >
                  Get Started
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>

      {/* Global Search Modal */}
      <SearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />
    </>
  );
}
