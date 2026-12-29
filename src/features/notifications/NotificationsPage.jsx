import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bike,
  Trophy,
  Headphones,
  Wallet,
  ShieldCheck,
  Megaphone,
  BellOff,
} from 'lucide-react';
import { useAppState } from '../../app/providers/AppStateContext.jsx';
import PageHeader from '../../components/navigation/PageHeader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const CATEGORY_STYLE = {
  ORDER: { icon: Bike, bg: 'var(--color-primary-soft)', color: 'var(--color-primary)' },
  OFFER: { icon: Trophy, bg: 'var(--color-success-soft)', color: 'var(--color-on-success-soft)' },
  SUPPORT: { icon: Headphones, bg: 'var(--color-surface-secondary)', color: 'var(--color-on-surface-secondary)' },
  PAYOUT: { icon: Wallet, bg: 'var(--color-success-soft)', color: 'var(--color-on-success-soft)' },
  SAFETY: { icon: ShieldCheck, bg: 'var(--color-warning-soft)', color: 'var(--color-on-warning-soft)' },
  SURGE: { icon: Megaphone, bg: 'var(--color-primary-soft)', color: 'var(--color-primary)' },
};

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { state, unreadCount, markNotificationRead, markAllNotificationsRead } = useAppState();

  const groups = ['Today', 'Earlier This Week'];

  const handleOpen = (notif) => {
    if (!notif.read) {
      markNotificationRead(notif.id);
    }
    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <>
      <PageHeader
        title="Notifications"
        showBack
        backTo="/"
        right={
          unreadCount > 0 ? (
            <button
              type="button"
              className="btn btn--ghost"
              style={{ fontSize: 13 }}
              onClick={markAllNotificationsRead}
            >
              Mark all read
            </button>
          ) : (
            <span className="text-secondary" style={{ fontSize: 12 }}>All read</span>
          )
        }
      />

      <main className="page-main">
        {state.notifications.length === 0 ? (
          <EmptyState
            icon={BellOff}
            title="No notifications yet"
            description="Order offers, payout confirmations, and incentive updates will appear here."
          />
        ) : (
          groups.map((groupName) => {
            const list = state.notifications.filter((n) => n.group === groupName);
            if (!list.length) return null;
            return (
              <section key={groupName} className="col" style={{ gap: 10 }}>
                <h2 className="text-secondary" style={{ fontSize: 13, fontWeight: 600, paddingLeft: 2 }}>
                  {groupName}
                </h2>
                {list.map((notif) => {
                  const style = CATEGORY_STYLE[notif.category] || CATEGORY_STYLE.ORDER;
                  const Icon = style.icon;
                  return (
                    <button
                      key={notif.id}
                      type="button"
                      className="card card--interactive card--compact"
                      onClick={() => handleOpen(notif)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: 12,
                        borderColor: notif.read ? 'var(--color-border)' : 'var(--color-border-strong)',
                      }}
                    >
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '999px',
                          background: style.bg,
                          color: style.color,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={19} aria-hidden="true" />
                      </div>
                      <div className="col" style={{ gap: 4, flex: 1, minWidth: 0 }}>
                        <div className="row--between" style={{ gap: 8 }}>
                          <span style={{ fontSize: 15, fontWeight: notif.read ? 600 : 700, textAlign: 'left' }}>
                            {notif.title}
                          </span>
                          <div className="row" style={{ gap: 6, flexShrink: 0 }}>
                            <span className="text-secondary tabular-nums" style={{ fontSize: 12 }}>
                              {notif.timeLabel}
                            </span>
                            {!notif.read && (
                              <span
                                aria-label="Unread"
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '999px',
                                  background: 'var(--color-brand-red)',
                                }}
                              />
                            )}
                          </div>
                        </div>
                        <p className="text-secondary" style={{ fontSize: 13, textAlign: 'left' }}>
                          {notif.body}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </section>
            );
          })
        )}
      </main>
    </>
  );
}
