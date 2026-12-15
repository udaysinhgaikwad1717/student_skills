import React from 'react';
import { X, Star, GraduationCap, Clock, CalendarPlus, Award } from 'lucide-react';
import { getOfferAverageRating, getOpenSlotsCount } from '../utils/skillSwapEngine';

export default function MentorProfileModal({
  mentor,
  offers,
  bookings,
  activeMemberId,
  onClose,
  onSelectOfferToBook,
}) {
  if (!mentor) return null;

  const mentorOffers = offers.filter((o) => o.mentorId === mentor.id);
  const completedCount = bookings.filter(
    (b) => b.mentorId === mentor.id && b.status === 'Completed'
  ).length;

  const allRatings = mentorOffers.flatMap((o) => o.ratings);
  const overallRating =
    allRatings.length > 0
      ? Number((allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(1))
      : 0;

  const initials = mentor.name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isSelf = mentor.id === activeMemberId;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card wide" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header" style={{ alignItems: 'flex-start', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div className="avatar avatar-lg">{initials}</div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={{ fontSize: 20, fontWeight: 800 }}>{mentor.name}</h2>
                {isSelf && <span className="badge badge-cat">You</span>}
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>
                {mentor.major}
              </p>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                {mentor.bio}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close mentor profile"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 12,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            padding: 14,
            marginBottom: 18,
            textAlign: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Mentor Rating
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
              <Star size={16} color="#f59e0b" fill="#f59e0b" style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {overallRating > 0 ? `${overallRating} / 5` : 'New'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {allRatings.length} learner review{allRatings.length === 1 ? '' : 's'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Sessions Taught
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
              <Award size={16} color="var(--success)" style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {completedCount}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Verified completions</div>
          </div>

          <div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Active Offers
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, marginTop: 2 }}>
              <GraduationCap size={16} color="var(--primary)" style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {mentorOffers.length}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>1-on-1 peer courses</div>
          </div>
        </div>

        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>
          Skill Offers by {mentor.name}
        </h3>

        {mentorOffers.length === 0 ? (
          <div className="empty-state" style={{ padding: 20 }}>
            <p>This mentor has not published any skill offers yet.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {mentorOffers.map((offer) => {
              const openSlots = getOpenSlotsCount(offer);
              const avg = getOfferAverageRating(offer);

              return (
                <div
                  key={offer.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '13px 15px',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <div style={{ display: 'flex', gap: 6, marginBottom: 5 }}>
                      <span className="badge badge-cat">{offer.category}</span>
                      <span className="badge badge-level">{offer.level}</span>
                      <span className="badge badge-warning">
                        ★ {offer.ratings.length > 0 ? avg : 'New'}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{offer.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      <Clock size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {offer.duration} mins • <strong>{offer.creditCost} Credits</strong> •{' '}
                      {openSlots} open slot(s)
                    </div>
                  </div>

                  <div>
                    {isSelf ? (
                      <span className="badge badge-level">Your Offer</span>
                    ) : openSlots === 0 ? (
                      <span className="badge badge-danger">Fully Booked</span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          onClose();
                          onSelectOfferToBook(offer);
                        }}
                      >
                        <CalendarPlus size={14} />
                        <span>Book Slot</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
