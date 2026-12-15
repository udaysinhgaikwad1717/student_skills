import React, { useMemo } from 'react';
import { Calendar, Trophy, Star } from 'lucide-react';
import { formatDateOnly, formatTimeRange } from '../utils/timeUtils';
import { getOfferAverageRating } from '../utils/skillSwapEngine';

export default function CalendarLeaderboardView({
  members,
  offers,
  bookings,
  activeMemberId,
  onOpenMentorProfile,
}) {
  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const upcomingGrouped = useMemo(() => {
    const list = bookings
      .filter(
        (b) =>
          b.status === 'Booked' &&
          (b.learnerId === activeMemberId || b.mentorId === activeMemberId)
      )
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

    const groups = {};
    list.forEach((b) => {
      const dayKey = formatDateOnly(b.startTime);
      if (!groups[dayKey]) groups[dayKey] = [];
      groups[dayKey].push(b);
    });
    return Object.entries(groups);
  }, [bookings, activeMemberId]);

  const leaderboard = useMemo(() => {
    return members
      .map((m) => {
        const completedCount = bookings.filter(
          (b) => b.mentorId === m.id && b.status === 'Completed'
        ).length;
        const mentorOffers = offers.filter((o) => o.mentorId === m.id);
        const allRatings = mentorOffers.flatMap((o) => o.ratings);
        const avgRating =
          allRatings.length > 0
            ? Number((allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1))
            : mentorOffers.length > 0
            ? getOfferAverageRating(mentorOffers[0])
            : 0;

        return {
          ...m,
          completedCount,
          offersCount: mentorOffers.length,
          avgRating,
        };
      })
      .sort((a, b) => b.completedCount - a.completedCount || b.avgRating - a.avgRating);
  }, [members, offers, bookings]);

  return (
    <div className="two-col-equal">
      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={18} color="var(--primary)" />
            <h2 className="panel-title">Upcoming Sessions Calendar</h2>
          </div>
        </div>

        {upcomingGrouped.length === 0 ? (
          <div className="empty-state">
            <h4>No upcoming sessions scheduled</h4>
            <p>Active learning and mentoring sessions appear here grouped by day.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {upcomingGrouped.map(([day, items]) => (
              <div
                key={day}
                style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 12,
                  background: 'var(--bg-subtle)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: 'var(--primary)' }}>
                  {day}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {items.map((b) => {
                    const isTeaching = b.mentorId === activeMemberId;
                    const peerId = isTeaching ? b.learnerId : b.mentorId;
                    const peer = memberMap[peerId]?.name;
                    return (
                      <div
                        key={b.id}
                        style={{
                          background: 'var(--bg-surface)',
                          padding: '10px 12px',
                          borderRadius: 6,
                          border: '1px solid var(--border-color)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{b.skillTitle}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {formatTimeRange(b.startTime, b.duration)} •{' '}
                            {isTeaching ? 'Learner: ' : 'Mentor: '}
                            <button
                              type="button"
                              className="mentor-link"
                              onClick={() => onOpenMentorProfile(peerId)}
                            >
                              {peer}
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
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={18} color="#f59e0b" />
            <h2 className="panel-title">Top Mentors Leaderboard</h2>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Mentor</th>
                <th>Completed</th>
                <th>Avg Rating</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((m, idx) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 800 }}>#{idx + 1}</td>
                  <td>
                    <button
                      type="button"
                      className="mentor-link"
                      style={{ fontWeight: 700 }}
                      onClick={() => onOpenMentorProfile(m.id)}
                    >
                      {m.name}
                    </button>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{m.major}</div>
                  </td>
                  <td>
                    <span className="badge badge-success">{m.completedCount} Sessions</span>
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      {m.avgRating > 0 ? m.avgRating : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
