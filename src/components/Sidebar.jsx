import React from 'react';
import {
  LayoutDashboard,
  Compass,
  Wallet,
  CalendarCheck,
  GraduationCap,
  Trophy,
  UserCircle,
  RotateCcw,
  Moon,
  Sun,
} from 'lucide-react';

export default function Sidebar({
  activeTab,
  setActiveTab,
  activeBookingsCount,
  mentorPendingCount,
  rollNumber,
  onRollNumberChange,
  darkMode,
  onToggleDarkMode,
  onResetDemo,
  mobileOpen,
  setMobileOpen,
}) {
  const workspaceNav = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Skill Marketplace', icon: Compass },
    { id: 'wallet', label: 'Credit Wallet', icon: Wallet },
    {
      id: 'sessions',
      label: 'My Sessions',
      icon: CalendarCheck,
      badge: activeBookingsCount > 0 ? `${activeBookingsCount}/3` : null,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      icon: GraduationCap,
      badge: mentorPendingCount > 0 ? String(mentorPendingCount) : null,
    },
  ];

  const communityNav = [
    { id: 'calendar', label: 'Calendar & Leaders', icon: Trophy },
    { id: 'profile', label: 'My Profile & Skills', icon: UserCircle },
  ];

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  return (
    <>
      <div
        className={`sidebar-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand-box">
          <div className="brand-logo">S</div>
          <div>
            <div className="brand-title">
              <span>SkillSwap</span>
              <span className="saas-tag">PRO</span>
            </div>
            <div className="brand-sub">Peer Time-Credit Exchange</div>
          </div>
        </div>

        <div className="roll-badge">
          <label htmlFor="roll-number-input">Student Roll Number</label>
          <input
            id="roll-number-input"
            className="roll-input"
            value={rollNumber}
            onChange={(e) => onRollNumberChange(e.target.value)}
            placeholder="Enter Roll Number"
          />
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          <div className="nav-section-label">Workspace</div>
          {workspaceNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.badge && <span className="nav-pill">{item.badge}</span>}
              </button>
            );
          })}

          <div className="nav-section-label" style={{ marginTop: 12 }}>
            Community & Account
          </div>
          {communityNav.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onToggleDarkMode}
            style={{ width: '100%', justifyContent: 'flex-start' }}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            <span>{darkMode ? 'Light Theme' : 'Dark Theme'}</span>
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={onResetDemo}
            style={{ width: '100%', justifyContent: 'flex-start' }}
          >
            <RotateCcw size={16} />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>
    </>
  );
}
