import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, CheckCheck, Trash2, AlertTriangle, AlertOctagon, Clock, ShoppingBag, Truck, Repeat, Info } from 'lucide-react';
import gsap from 'gsap';
import { NotificationItem } from '../../types/index.js';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onNavigateTo: (link: string) => void;
}

export const NotificationsDrawer: React.FC<NotificationsDrawerProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
  onNavigateTo,
}) => {
  const [isRendered, setIsRendered] = useState(isOpen);
  const isClosingRef = useRef(false);
  const backdropRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  // Bidirectional Exit Animation
  const animateAndClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    const backdrop = backdropRef.current;
    const drawer = drawerRef.current;

    if (backdrop && drawer) {
      const tl = gsap.timeline({
        onComplete: () => {
          setIsRendered(false);
          isClosingRef.current = false;
          onClose();
        }
      });

      tl.to(drawer, {
        x: '100%',
        duration: 0.26,
        ease: 'power3.in'
      }, 0);

      tl.to(backdrop, {
        opacity: 0,
        duration: 0.24,
        ease: 'power2.in'
      }, 0);
    } else {
      setIsRendered(false);
      isClosingRef.current = false;
      onClose();
    }
  }, [onClose]);

  // Synchronize open state
  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      isClosingRef.current = false;
    } else if (isRendered && !isClosingRef.current) {
      animateAndClose();
    }
  }, [isOpen]);

  // Entrance Animation
  useEffect(() => {
    if (isRendered && !isClosingRef.current) {
      const backdrop = backdropRef.current;
      const drawer = drawerRef.current;

      document.body.style.overflow = 'hidden';

      if (backdrop && drawer) {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        tl.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: 0.28 },
          0
        );

        tl.fromTo(
          drawer,
          { x: '100%' },
          { x: '0%', duration: 0.36, ease: 'power3.out' },
          0.02
        );
      }
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isRendered]);

  // Escape key handler
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isRendered && !isClosingRef.current) {
        animateAndClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isRendered, animateAndClose]);

  if (!isRendered) return null;

  const renderIcon = (type: NotificationItem['type'], _severity: NotificationItem['severity']) => {
    switch (type) {
      case 'low_stock':
        return <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />;
      case 'out_of_stock':
        return <AlertOctagon className="w-4 h-4 text-[#EF4444]" />;
      case 'expiring':
      case 'expired':
        return <Clock className="w-4 h-4 text-[#F97316]" />;
      case 'sale':
        return <ShoppingBag className="w-4 h-4 text-[#10B981]" />;
      case 'po_status':
        return <Truck className="w-4 h-4 text-[#F4C24A]" />;
      case 'subscriber':
        return <Repeat className="w-4 h-4 text-[#3B82F6]" />;
      default:
        return <Info className="w-4 h-4 text-[#F4C24A]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Frosted Backdrop */}
      <div aria-hidden="true"
        ref={backdropRef}
        className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={animateAndClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-none">
        <div
          ref={drawerRef}
          className="w-screen max-w-md bg-[var(--card)] border-l border-[var(--edge)] shadow-2xl flex flex-col z-10 pointer-events-auto backdrop-blur-xl"
        >
          {/* Header */}
          <div className="px-5 py-4.5 border-b border-[var(--edge)] flex items-center justify-between bg-white/40 dark:bg-white/[0.02]">
            <div>
              <h3 className="text-sm font-bold font-heading text-[var(--ink)]">
                Store Alerts & Notifications
              </h3>
              <p className="text-xs text-[var(--muted)] mt-0.5">
                {notifications.filter(n => !n.read).length} unread updates
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={onMarkAllRead}
                className="w-8 h-8 rounded-full border border-[var(--edge)] flex items-center justify-center text-[var(--muted)] hover:text-[#F4C24A] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                title="Mark all as read"
              >
                <CheckCheck className="w-4 h-4" />
              </button>
              <button
                onClick={onClearAll}
                className="w-8 h-8 rounded-full border border-[var(--edge)] flex items-center justify-center text-[var(--muted)] hover:text-[#EF4444] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                title="Clear all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={animateAndClose}
                className="w-8 h-8 rounded-full border border-[var(--edge)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer ml-1"
                title="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--hair)] p-2">
            {notifications.length === 0 ? (
              <div className="text-center py-20 text-[var(--muted)]">
                <Info className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-semibold">All caught up!</p>
                <p className="text-[11px] mt-1">No active inventory or billing alerts.</p>
              </div>
            ) : (
              notifications.map(notif => (
                <div role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onMarkRead(notif.id); if (notif.link) { onNavigateTo(notif.link); animateAndClose(); } } }}
                  key={notif.id}
                  onClick={() => {
                    onMarkRead(notif.id);
                    if (notif.link) {
                      onNavigateTo(notif.link);
                      animateAndClose();
                    }
                  }}
                  className={`p-3.5 rounded-2xl cursor-pointer transition-colors relative flex items-start gap-3 my-1 ${
                    notif.read
                      ? 'hover:bg-black/5 dark:hover:bg-white/5'
                      : 'bg-[#7866F5]/10 hover:bg-[#7866F5]/15'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-white dark:bg-[#242531] border border-[var(--edge)] shrink-0 shadow-2xs">
                    {renderIcon(notif.type, notif.severity)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`text-xs ${notif.read ? 'font-medium text-[var(--ink)]' : 'font-bold text-[#7866F5]'}`}>
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-[var(--muted)]">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">
                      {notif.message}
                    </p>
                  </div>
                  {!notif.read && (
                    <span className="w-2 h-2 rounded-full bg-[#7866F5] shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
