import React, { useMemo, useState } from 'react';
import { X, Calendar, Clock, Coins, AlertTriangle, ArrowRight } from 'lucide-react';
import {
  formatDateOnly,
  formatDateTime,
  formatTimeRange,
  isPastTime,
} from '../utils/timeUtils';

export default function BookingModal({
  offer,
  mentor,
  activeMember,
  balance,
  activeBookingsCount,
  onClose,
  onConfirmBooking,
}) {
  const firstOpen = offer.slots.find((s) => !s.bookedByBookingId && !isPastTime(s.startTime));
  const [selectedSlotId, setSelectedSlotId] = useState(
    firstOpen ? firstOpen.id : offer.slots[0]?.id || ''
  );
  const [selectedDay, setSelectedDay] = useState('All');

  const dayTabs = useMemo(() => {
    const days = Array.from(new Set(offer.slots.map((s) => formatDateOnly(s.startTime))));
    return ['All', ...days];
  }, [offer.slots]);

  const visibleSlots = useMemo(() => {
    if (selectedDay === 'All') return offer.slots;
    return offer.slots.filter((s) => formatDateOnly(s.startTime) === selectedDay);
  }, [offer.slots, selectedDay]);

  const isOwnOffer = offer.mentorId === activeMember.id;
  const insufficientCredits = balance < offer.creditCost;
  const limitReached = activeBookingsCount >= 3;
  const projectedBalance = balance - offer.creditCost;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirmBooking(offer.id, selectedSlotId);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header" style={{ marginBottom: 10 }}>
          <div>
            <span className="badge badge-cat">{offer.category}</span>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>{offer.title}</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Mentor: <strong>{mentor?.name}</strong> • {offer.level} • {offer.duration} mins
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 8,
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: 12.5,
            marginBottom: 14,
          }}
        >
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>Session Cost</div>
            <strong>{offer.creditCost} Credits</strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>Wallet Preview</div>
            <strong>
              {balance} <ArrowRight size={11} style={{ verticalAlign: 'middle' }} />{' '}
              <span style={{ color: projectedBalance < 0 ? 'var(--danger)' : 'var(--success)' }}>
                {projectedBalance} Cr
              </span>
            </strong>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>Active Limit</div>
            <strong>{activeBookingsCount} / 3 Used</strong>
          </div>
        </div>

        {isOwnOffer && (
          <div
            style={{
              background: 'var(--danger-soft)',
              color: 'var(--danger)',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12.5,
              marginBottom: 12,
              display: 'flex',
              gap: 8,
              alignItems: 'center',
            }}
          >
            <AlertTriangle size={16} />
            <span>You cannot book your own offer. Switch members in the top bar to book.</span>
          </div>
        )}

        {!isOwnOffer && insufficientCredits && (
          <div
            style={{
              background: 'var(--warning-soft)',
              color: 'var(--warning)',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12.5,
              marginBottom: 12,
            }}
          >
            Notice: Your current balance ({balance} cr) is lower than the {offer.creditCost}-credit cost.
          </div>
        )}

        {!isOwnOffer && limitReached && (
          <div
            style={{
              background: 'var(--warning-soft)',
              color: 'var(--warning)',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12.5,
              marginBottom: 12,
            }}
          >
            Notice: You already hold 3 active bookings (maximum allowed).
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={{ fontSize: 13, fontWeight: 700, display: 'block', marginBottom: 4 }}>
            Filter by Day & Select a Time Slot (Next 7 Days):
          </label>

          {dayTabs.length > 2 && (
            <div className="day-tabs">
              {dayTabs.map((day) => (
                <button
                  key={day}
                  type="button"
                  className={`day-tab ${selectedDay === day ? 'active' : ''}`}
                  onClick={() => setSelectedDay(day)}
                >
                  {day}
                </button>
              ))}
            </div>
          )}

          <div className="slots-list">
            {visibleSlots.map((slot) => {
              const taken = Boolean(slot.bookedByBookingId);
              const past = isPastTime(slot.startTime);
              const unavailable = taken || past;

              return (
                <label
                  key={slot.id}
                  className={`slot-option ${selectedSlotId === slot.id ? 'selected' : ''} ${
                    unavailable ? 'disabled' : ''
                  }`}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input
                      type="radio"
                      name="slot"
                      value={slot.id}
                      checked={selectedSlotId === slot.id}
                      onChange={() => setSelectedSlotId(slot.id)}
                    />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>
                        <Calendar size={13} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                        {formatDateTime(slot.startTime)}
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                        <Clock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                        {formatTimeRange(slot.startTime, offer.duration)}
                      </div>
                    </div>
                  </div>

                  {taken ? (
                    <span className="badge badge-danger">Taken</span>
                  ) : past ? (
                    <span className="badge badge-warning">Past</span>
                  ) : (
                    <span className="badge badge-success">Available</span>
                  )}
                </label>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!selectedSlotId}>
              <Coins size={15} />
              <span>Confirm Booking ({offer.creditCost} Cr)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
