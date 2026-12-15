import React from 'react';
import { Menu, Coins, Users } from 'lucide-react';

const TAB_META = {
  dashboard: {
    title: 'Executive Overview',
    subtitle: 'Real-time credit analytics, active learning velocity, and upcoming schedule',
  },
  marketplace: {
    title: 'Skill Marketplace',
    subtitle: 'Browse peer-led sessions, inspect mentor profiles, and book with time credits',
  },
  wallet: {
    title: 'Credit Wallet & Ledger',
    subtitle: 'Every credit earned, spent, or refunded is reconciled in real time',
  },
  sessions: {
    title: 'My Learning Sessions',
    subtitle: 'Manage upcoming bookings, cancel under the 2-hour rule, and rate completed sessions',
  },
  mentor: {
    title: 'Mentor Desk',
    subtitle: 'Publish new skill offers and complete started sessions to earn time credits',
  },
  calendar: {
    title: 'Upcoming Calendar & Top Mentors',
    subtitle: '7-day session schedule and campus mentor leaderboard',
  },
  profile: {
    title: 'My Profile & Skill Management',
    subtitle: 'Customize your student profile and manage open time slots on your offers',
  },
};

export default function Header({
  activeTab,
  members,
  activeMemberId,
  onSelectMember,
  balance,
  rollNumber,
  onOpenWallet,
  onOpenMobileMenu,
}) {
  const meta = TAB_META[activeTab] || TAB_META.dashboard;

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="page-heading">{meta.title}</h1>
          <p className="page-subtitle">{meta.subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <span
          className="badge badge-cat"
          style={{ padding: '7px 12px', fontSize: '12px', fontFamily: 'monospace' }}
          title="Student Roll Number"
        >
          Roll: {rollNumber || '2601030046'}
        </span>

        <button
          type="button"
          className="wallet-chip"
          onClick={onOpenWallet}
          title="View Credit Wallet"
        >
          <Coins size={16} />
          <span>{balance} Credits</span>
        </button>

        <div className="member-switcher">
          <Users size={15} color="var(--primary)" />
          <label htmlFor="member-select">Member:</label>
          <select
            id="member-select"
            value={activeMemberId}
            onChange={(e) => onSelectMember(e.target.value)}
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
