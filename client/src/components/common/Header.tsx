import React, { useState, useEffect, useRef } from 'react';
import { Bell, Sun, Moon, Mail, UserCircle, LogOut, Settings as SettingsIcon, ChevronDown, Store } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { SearchInput } from './SearchInput.js';

interface HeaderProps {
  onOpenNotifications: () => void;
  unreadNotificationsCount: number;
  onSearchGlobal?: (query: string) => void;
  onNavigateTab?: (tab: string) => void;
  onTogglePublicStorefront?: () => void;
  onLogoutStaff?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenNotifications,
  unreadNotificationsCount,
  onSearchGlobal,
  onNavigateTab,
  onTogglePublicStorefront,
  onLogoutStaff,
}) => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Ctrl+K or Cmd+F keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'f')) {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (onSearchGlobal) {
      onSearchGlobal(e.target.value);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 w-full border-b border-[var(--hair)] bg-[var(--side)] backdrop-blur-md px-4 sm:px-6 flex items-center justify-between transition-colors">
      {/* Search Input (Master SearchInput Component) */}
      <div className="flex items-center w-[280px] max-w-[300px] mr-4">
        <SearchInput
          id="global-search-input"
          size="md"
          value={searchQuery}
          onChange={handleSearchChange}
          placeholder="Search..."
          shortcut="⌘ K"
          containerClassName="w-full max-w-[300px]"
        />
      </div>

      {/* Right Action Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Inbox Button */}
        <button
          onClick={() => onNavigateTab?.('inbox')}
          className="relative p-2 rounded-xl text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] shadow-xs transition-colors cursor-pointer"
          title="Operational Inbox & Alerts"
        >
          <Mail className="w-4 h-4" />
          <span className="absolute top-1 right-1 flex h-2 w-2">
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F4C24A]"></span>
          </span>
        </button>

        {/* Notifications Icon Button */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] shadow-xs transition-colors cursor-pointer"
          title="Notifications & Alerts"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute top-1 right-1 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F4C24A] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F4C24A]"></span>
            </span>
          )}
        </button>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-[var(--muted)] hover:text-[var(--ink)] bg-[var(--card)] border border-[var(--edge)] shadow-xs transition-colors cursor-pointer"
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-[#F4C24A]" />}
        </button>

        {/* User Profile Pill & Dropdown */}
        <div className="relative pl-2 border-l border-[var(--hair)]" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 p-1 rounded-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#F4C24A] text-[#1F1F24] font-bold flex items-center justify-center text-xs shadow-xs shrink-0">
              {user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2) : 'EF'}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-[var(--ink)] leading-tight truncate max-w-[120px]">
                {user?.name || 'Dr. Enzo Fernandez'}
              </p>
              <p className="text-[10px] text-[var(--muted)] leading-tight truncate max-w-[120px]">
                {user?.role || 'Store Owner'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--muted)] hidden lg:block" />
          </button>

          {/* User Menu Dropdown */}
          {isUserMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-[var(--edge)] bg-[var(--card)] shadow-[var(--shadow)] backdrop-blur-xl p-1.5 z-50 text-xs space-y-0.5">
              <div className="px-3 py-2 border-b border-[var(--edge)] mb-1">
                <p className="font-bold text-[var(--ink)] truncate">{user?.name}</p>
                <p className="text-[10px] text-[var(--muted)] truncate">{user?.email}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  onTogglePublicStorefront?.();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[var(--ink)] hover:bg-[#F4C24A]/15 hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <Store className="w-4 h-4 text-[#F4C24A]" />
                <span className="font-semibold">Public Storefront</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  onNavigateTab?.('profile');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[var(--ink)] hover:bg-[#F4C24A]/15 hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <UserCircle className="w-4 h-4 text-[#F4C24A]" />
                <span className="font-semibold">My Profile</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  onNavigateTab?.('inbox');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[var(--ink)] hover:bg-[#F4C24A]/15 hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <Mail className="w-4 h-4 text-[#F4C24A]" />
                <span className="font-semibold">Inbox & Alerts</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  onNavigateTab?.('settings');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-[var(--ink)] hover:bg-[#F4C24A]/15 hover:text-[var(--ink)] transition-colors cursor-pointer"
              >
                <SettingsIcon className="w-4 h-4 text-[var(--muted)]" />
                <span className="font-semibold">Settings</span>
              </button>

              <div className="border-t border-[var(--edge)] my-1" />

              <button
                type="button"
                onClick={() => {
                  setIsUserMenuOpen(false);
                  logout();
                  onLogoutStaff?.();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-semibold">Sign Out to Public Store</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
