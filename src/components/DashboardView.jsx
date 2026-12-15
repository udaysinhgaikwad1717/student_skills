import React, { useMemo, useState } from 'react';
import {
  Wallet,
  CalendarCheck,
  GraduationCap,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Clock,
  BarChart3,
} from 'lucide-react';
import { formatDateTime, formatTimeRange } from '../utils/timeUtils';
import { getOfferAverageRating } from '../utils/skillSwapEngine';

export default function DashboardView({
  activeMember,
  balance,
  ledger,
  offers,
  bookings,
  members,
  rollNumber,
  onNavigate,
  onOpenMentorProfile,
}) {
  const [hoveredBar, setHoveredBar] = useState(null);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const myActiveLearning = useMemo(
    () =>
      bookings.filter(
        (b) => b.learnerId === activeMember.id && b.status === 'Booked'
      ),
    [bookings, activeMember.id]
  );

  const myCompletedTeaching = useMemo(
    () =>
      bookings.filter(
        (b) => b.mentorId === activeMember.id && b.status === 'Completed'
      ),
    [bookings, activeMember.id]
  );

  const myPendingTeaching = useMemo(
    () =>
      bookings.filter(
        (b) => b.mentorId === activeMember.id && b.status === 'Booked'
      ),
    [bookings, activeMember.id]
  );

  const txSummary = useMemo(() => {
    const earned = ledger
      .filter((t) => t.type === 'Earning')
      .reduce((s, t) => s + t.amount, 0);
    const spent = ledger
      .filter((t) => t.type === 'Booking')
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    const refunded = ledger
      .filter((t) => t.type === 'Refund')
      .reduce((s, t) => s + t.amount, 0);

    return [
      { id: 'grant', label: 'Starting Grant', value: activeMember.startingCredits, color: '#6366f1' },
      { id: 'earned', label: 'Earned Teaching', value: earned, color: '#10b981' },
      { id: 'refunded', label: 'Refunds Issued', value: refunded, color: '#f59e0b' },
      { id: 'spent', label: 'Credits Spent', value: spent, color: '#0ea5e9' },
    ];
  }, [ledger, activeMember.startingCredits]);

  const maxBarVal = Math.max(...txSummary.map((d) => d.value), 10);

  const categoryStats = useMemo(() => {
    const counts = {};
    offers.forEach((o) => {
      counts[o.category] = (counts[o.category] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([category, count]) => ({
        category,
        count,
        pct: Math.round((count / Math.max(offers.length, 1)) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [offers]);

  const nextSessions = useMemo(() => {
    return bookings
      .filter(
        (b) =>
          b.status === 'Booked' &&
          (b.learnerId === activeMember.id || b.mentorId === activeMember.id)
      )
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
      .slice(0, 4);
  }, [bookings, activeMember.id]);

  const spotlightOffers = useMemo(() => {
    return [...offers]
      .sort((a, b) => getOfferAverageRating(b) - getOfferAverageRating(a))
      .slice(0, 3);
  }, [offers]);

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-tag">
            <Sparkles size={13} />
            <span>Welcome back, {activeMember.name}</span>
          </div>
          <h2 className="hero-title">Peer Skill Exchange Command Center</h2>
          <p className="hero-desc">
            {activeMember.major} — {activeMember.bio}
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#ffffff', color: '#1e1b4b', fontWeight: 700 }}
              onClick={() => onNavigate('marketplace')}
            >
              <span>Explore Marketplace</span>
              <ArrowRight size={14} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{
                background: 'rgba(255,255,255,0.16)',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.3)',
              }}
              onClick={() => onNavigate('mentor')}
            >
              <span>Open Mentor Desk</span>
            </button>
          </div>
        </div>

        <div className="hero-roll-card">
          <span>Submitted By • Roll Number</span>
          <strong>{rollNumber || '2601030046'}</strong>
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card" onClick={() => onNavigate('wallet')} style={{ cursor: 'pointer' }}>
          <div className="stat-label">
            <span>Available Time Credits</span>
            <Wallet size={16} color="var(--primary)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--primary)' }}>
            {balance} Cr
          </div>
          <div className="stat-hint">100% ledger-reconciled balance</div>
        </div>

        <div className="stat-card" onClick={() => onNavigate('sessions')} style={{ cursor: 'pointer' }}>
          <div className="stat-label">
            <span>Active Learning Bookings</span>
            <CalendarCheck size={16} color="var(--secondary)" />
          </div>
          <div className="stat-value">{myActiveLearning.length} / 3</div>
          <div className="stat-hint">Maximum 3 concurrent bookings</div>
        </div>

        <div className="stat-card" onClick={() => onNavigate('mentor')} style={{ cursor: 'pointer' }}>
          <div className="stat-label">
            <span>Mentor Queue & Completed</span>
            <GraduationCap size={16} color="var(--success)" />
          </div>
          <div className="stat-value">
            {myCompletedTeaching.length}{' '}
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>
              done ({myPendingTeaching.length} upcoming)
            </span>
          </div>
          <div className="stat-hint">Earn credits upon session completion</div>
        </div>

        <div className="stat-card" onClick={() => onNavigate('marketplace')} style={{ cursor: 'pointer' }}>
          <div className="stat-label">
            <span>Live Campus Skill Offers</span>
            <TrendingUp size={16} color="var(--accent)" />
          </div>
          <div className="stat-value">{offers.length}</div>
          <div className="stat-hint">Across {categoryStats.length} peer disciplines</div>
        </div>
      </div>

      <div className="two-col-equal">
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BarChart3 size={18} color="var(--primary)" />
              <h3 className="panel-title">Credit Flow Analytics ({activeMember.name})</h3>
            </div>
            {hoveredBar && (
              <span className="badge badge-cat">
                {hoveredBar.label}: {hoveredBar.value} Cr
              </span>
            )}
          </div>

          <svg
            viewBox="0 0 420 190"
            style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
            role="img"
            aria-label="Credit flow analytics chart"
          >
            {[0, 0.5, 1].map((step, i) => {
              const y = 145 - step * 115;
              const val = Math.round(maxBarVal * step);
              return (
                <g key={i}>
                  <line
                    x1="36"
                    y1={y}
                    x2="405"
                    y2={y}
                    stroke="var(--border-color)"
                    strokeDasharray="3 3"
                  />
                  <text x="8" y={y + 4} fontSize="10" fill="var(--text-muted)">
                    {val}
                  </text>
                </g>
              );
            })}

            {txSummary.map((item, index) => {
              const barWidth = 54;
              const gap = 36;
              const x = 54 + index * (barWidth + gap);
              const barHeight = Math.max((item.value / maxBarVal) * 115, 6);
              const y = 145 - barHeight;
              const isHovered = hoveredBar?.id === item.id;

              return (
                <g
                  key={item.id}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredBar(item)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx="7"
                    fill={item.color}
                    opacity={hoveredBar && !isHovered ? 0.55 : 1}
                  />
                  <text
                    x={x + barWidth / 2}
                    y={y - 6}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill="var(--text-primary)"
                  >
                    {item.value}
                  </text>
                  <text
                    x={x + barWidth / 2}
                    y="166"
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="600"
                    fill="var(--text-secondary)"
                  >
                    {item.label.split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Marketplace Skill Distribution</h3>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {offers.length} total offers
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {categoryStats.map((cat) => (
              <div key={cat.category}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 12.5,
                    fontWeight: 600,
                    marginBottom: 5,
                  }}
                >
                  <span>{cat.category}</span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {cat.count} {cat.count === 1 ? 'offer' : 'offers'} ({cat.pct}%)
                  </span>
                </div>
                <div className="chart-bar-track">
                  <div className="chart-bar-fill" style={{ width: `${cat.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="two-col-equal">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Your Upcoming Schedule</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('sessions')}
            >
              Manage All
            </button>
          </div>

          {nextSessions.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 12px' }}>
              <h4>No active sessions scheduled</h4>
              <p>Book a peer mentor from the Marketplace to fill your schedule.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {nextSessions.map((b) => {
                const isTeaching = b.mentorId === activeMember.id;
                const peerId = isTeaching ? b.learnerId : b.mentorId;
                const peer = memberMap[peerId];
                return (
                  <div
                    key={b.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '11px 13px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-subtle)',
                      border: '1px solid var(--border-color)',
                      gap: 10,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13.5 }}>{b.skillTitle}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {formatDateTime(b.startTime)} ({formatTimeRange(b.startTime, b.duration)}) •{' '}
                        {isTeaching ? 'Learner: ' : 'Mentor: '}
                        <button
                          type="button"
                          className="mentor-link"
                          onClick={() => onOpenMentorProfile(peerId)}
                        >
                          {peer?.name}
                        </button>
                      </div>
                    </div>
                    <span className={`badge ${isTeaching ? 'badge-success' : 'badge-cat'}`}>
                      {isTeaching ? 'Teaching' : 'Learning'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Top-Rated Campus Mentors</h3>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate('calendar')}
            >
              Leaderboard
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {spotlightOffers.map((offer) => {
              const mentor = memberMap[offer.mentorId];
              const rating = getOfferAverageRating(offer);
              return (
                <div
                  key={offer.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '11px 13px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    gap: 10,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5 }}>{offer.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      By{' '}
                      <button
                        type="button"
                        className="mentor-link"
                        onClick={() => onOpenMentorProfile(offer.mentorId)}
                      >
                        {mentor?.name}
                      </button>{' '}
                      • {offer.category} • {offer.creditCost} Cr
                    </div>
                  </div>
                  <span className="badge badge-warning">★ {rating}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
