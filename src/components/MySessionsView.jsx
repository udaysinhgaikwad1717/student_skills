import React, { useMemo, useState } from 'react';
import { Star, XCircle, Info } from 'lucide-react';
import {
  formatDateTime,
  formatTimeRange,
  isAtLeastTwoHoursBefore,
} from '../utils/timeUtils';

export default function MySessionsView({
  bookings,
  members,
  activeMemberId,
  onCancelSession,
  onRateSession,
  onOpenMentorProfile,
}) {
  const [selectedRatings, setSelectedRatings] = useState({});

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const myBookings = useMemo(() => {
    return bookings
      .filter((b) => b.learnerId === activeMemberId)
      .sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
  }, [bookings, activeMemberId]);

  const handleRatingSubmit = (bookingId) => {
    const val = selectedRatings[bookingId] || 5;
    onRateSession(bookingId, val);
  };

  return (
    <div>
      <div
        className="panel"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'var(--primary-soft)',
          borderColor: 'rgba(99, 102, 241, 0.25)',
          fontSize: 13,
        }}
      >
        <Info size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
        <div>
          <strong>Cancellation Refund Policy:</strong> Cancel at least <strong>2 hours</strong>{' '}
          before session start for a <strong>100% full refund</strong>. Cancelling within 2 hours
          grants a <strong>50% refund rounded down</strong> (e.g., 3 credits → 1 credit).
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Booked & Past Learning Sessions ({myBookings.length})</h2>
        </div>

        {myBookings.length === 0 ? (
          <div className="empty-state">
            <h4>No learning sessions booked yet</h4>
            <p>Head over to the Skill Marketplace to book your first peer session.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Skill & Mentor</th>
                  <th>Date & Time</th>
                  <th>Credits</th>
                  <th>Status</th>
                  <th>Actions / Review</th>
                </tr>
              </thead>
              <tbody>
                {myBookings.map((b) => {
                  const mentor = memberMap[b.mentorId];
                  const fullRefund = isAtLeastTwoHoursBefore(b.startTime);
                  const previewRefund = fullRefund ? b.credits : Math.floor(b.credits * 0.5);
                  const chosenStar = selectedRatings[b.id] || 5;

                  return (
                    <tr key={b.id}>
                      <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{b.id}</td>
                      <td>
                        <div style={{ fontWeight: 700 }}>{b.skillTitle}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          Mentor:{' '}
                          <button
                            type="button"
                            className="mentor-link"
                            onClick={() => onOpenMentorProfile(b.mentorId)}
                          >
                            {mentor?.name || 'Mentor'}
                          </button>{' '}
                          ({b.duration} mins)
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{formatDateTime(b.startTime)}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {formatTimeRange(b.startTime, b.duration)}
                        </div>
                      </td>
                      <td style={{ fontWeight: 700 }}>{b.credits} Cr</td>
                      <td>
                        <span
                          className={`badge ${
                            b.status === 'Booked'
                              ? 'badge-cat'
                              : b.status === 'Completed'
                              ? 'badge-success'
                              : 'badge-danger'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td>
                        {b.status === 'Booked' && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => onCancelSession(b.id)}
                            >
                              <XCircle size={14} />
                              <span>Cancel ({previewRefund} Cr refund)</span>
                            </button>
                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                              {fullRefund ? '≥2h left: 100% refund' : '<2h left: 50% rounded down'}
                            </span>
                          </div>
                        )}

                        {b.status === 'Completed' && b.rating === null && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <div className="stars-row" aria-label="Select rating 1 to 5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  className="star-btn"
                                  onClick={() =>
                                    setSelectedRatings((prev) => ({ ...prev, [b.id]: star }))
                                  }
                                  title={`${star} star${star > 1 ? 's' : ''}`}
                                >
                                  <Star
                                    size={17}
                                    fill={star <= chosenStar ? '#f59e0b' : 'none'}
                                  />
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleRatingSubmit(b.id)}
                            >
                              Submit
                            </button>
                          </div>
                        )}

                        {b.status === 'Completed' && b.rating !== null && (
                          <div className="stars-row" title="Rating submitted">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={15}
                                color="#f59e0b"
                                fill={star <= b.rating ? '#f59e0b' : 'none'}
                              />
                            ))}
                            <span style={{ fontSize: 12, fontWeight: 700, marginLeft: 4 }}>
                              ({b.rating}/5)
                            </span>
                          </div>
                        )}

                        {b.status === 'Cancelled' && (
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            Slot released
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
