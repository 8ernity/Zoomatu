import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ReceiptText, Wallet, Tag, User } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
  { to: '/earnings', label: 'Earnings', icon: Wallet },
  { to: '/offers', label: 'Offers', icon: Tag },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function BottomNav() {
  return (
    <nav aria-label="Primary navigation" className="bottom-nav">
      <div className="bottom-nav__grid">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `bottom-nav__item${isActive ? ' bottom-nav__item--active' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.4 : 1.9}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
