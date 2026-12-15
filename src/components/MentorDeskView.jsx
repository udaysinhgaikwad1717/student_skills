import React, { useMemo, useState } from 'react';
import { Plus, Trash2, CheckCircle2, Clock } from 'lucide-react';
import {
  formatDateTime,
  formatTimeRange,
  hasSessionStarted,
  toLocalDateTimeInput,
} from '../utils/timeUtils';
import { getOfferAverageRating, getOpenSlotsCount } from '../utils/skillSwapEngine';

const CATEGORIES = [
  'Programming',
  'Design',
  'Data & AI',
  'Music',
  'Languages',
  'Business',
  'Communication',
];

export default function MentorDeskView({
  activeMemberId,
  members,
  offers,
  bookings,
  onCreateOffer,
  onCompleteSession,
}) {
  const defaultNextSlot = () => {
    const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return toLocalDateTimeInput(d);
  };

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Programming');
  const [level, setLevel] = useState('Beginner');
  const [duration, setDuration] = useState(60);
  const [creditCost, setCreditCost] = useState(3);
  const [slotInput, setSlotInput] = useState(defaultNextSlot);
  const [slotTimes, setSlotTimes] = useState([]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const myOffers = useMemo(
    () => offers.filter((o) => o.mentorId === activeMemberId),
    [offers, activeMemberId]
  );

  const mentorBookings = useMemo(() => {
    return bookings
      .filter((b) => b.mentorId === activeMemberId)
      .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  }, [bookings, activeMemberId]);

  const handleAddSlot = () => {
    if (!slotInput) return;
    if (!slotTimes.includes(slotInput)) {
      setSlotTimes((prev) => [...prev, slotInput]);
    }
  };

  const handleRemoveSlot = (val) => {
    setSlotTimes((prev) => prev.filter((s) => s !== val));
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const ok = onCreateOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotTimes,
    });
    if (ok) {
      setTitle('');
      setDescription('');
      setSlotTimes([]);
    }
  };

  return (
    <div className="two-col">
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Create New Skill Offer</h2>
        </div>

        <form onSubmit={handleCreateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="input-group">
            <label htmlFor="offer-title">Skill Title *</label>
            <input
              id="offer-title"
              className="control"
              type="text"
              placeholder="e.g., SQL Joins & Query Optimization"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="offer-desc">Short Description</label>
            <textarea
              id="offer-desc"
              className="control"
              rows={2}
              placeholder="What will the learner build or master?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="input-group">
              <label htmlFor="offer-cat">Category *</label>
              <select
                id="offer-cat"
                className="control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="offer-level">Level *</label>
              <select
                id="offer-level"
                className="control"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div className="input-group">
              <label htmlFor="offer-duration">Duration *</label>
              <select
                id="offer-duration"
                className="control"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              >
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="offer-cost">Credit Cost (1–5) *</label>
              <input
                id="offer-cost"
                className="control"
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="offer-slot-picker">Available Time Slots (Next 7 Days) *</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="offer-slot-picker"
                className="control"
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleAddSlot}>
                <Plus size={16} />
                <span>Add</span>
              </button>
            </div>
          </div>

          {slotTimes.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {slotTimes.map((st) => (
                <div
                  key={st}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'var(--bg-subtle)',
                    padding: '6px 10px',
                    borderRadius: 6,
                    fontSize: 12,
                  }}
                >
                  <span>{formatDateTime(st)}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSlot(st)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}
                    aria-label="Remove slot"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
            Publish Skill Offer
          </button>
        </form>
      </div>

      <div>
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Bookings on Your Offers ({mentorBookings.length})</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Sorted by start time • Credits transfer only after session start time when marked Completed
              </p>
            </div>
          </div>

          {mentorBookings.length === 0 ? (
            <div className="empty-state">
              <h4>No learners have booked your sessions yet</h4>
              <p>Create compelling offers or switch to another demo member to book one.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Skill & Learner</th>
                    <th>Scheduled Time</th>
                    <th>Credits</th>
                    <th>Status</th>
                    <th>Mentor Action</th>
                  </tr>
                </thead>
                <tbody>
                  {mentorBookings.map((b) => {
                    const learner = memberMap[b.learnerId];
                    const started = hasSessionStarted(b.startTime);

                    return (
                      <tr key={b.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700 }}>{b.id}</td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{b.skillTitle}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            Learner: {learner?.name || 'Student'}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{formatDateTime(b.startTime)}</div>
                          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {formatTimeRange(b.startTime, b.duration)}
                          </div>
                        </td>
                        <td style={{ fontWeight: 700, color: 'var(--primary)' }}>+{b.credits} Cr</td>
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
                            <button
                              type="button"
                              className={`btn btn-sm ${started ? 'btn-success' : 'btn-secondary'}`}
                              onClick={() => onCompleteSession(b.id)}
                              title={
                                started
                                  ? 'Mark session completed and claim credits'
                                  : 'Available once session start time is reached'
                              }
                            >
                              {started ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                              <span>{started ? 'Mark Completed' : 'Awaiting Start'}</span>
                            </button>
                          )}
                          {b.status === 'Completed' && (
                            <span style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600 }}>
                              Credited (+{b.credits})
                            </span>
                          )}
                          {b.status === 'Cancelled' && (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                              Cancelled by learner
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

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Your Published Skill Offers ({myOffers.length})</h2>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category / Level</th>
                  <th>Duration & Cost</th>
                  <th>Rating</th>
                  <th>Open Slots</th>
                </tr>
              </thead>
              <tbody>
                {myOffers.map((o) => {
                  const open = getOpenSlotsCount(o);
                  return (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 700 }}>{o.title}</td>
                      <td>
                        {o.category} • {o.level}
                      </td>
                      <td>
                        {o.duration}m • {o.creditCost} Cr
                      </td>
                      <td>
                        {o.ratings.length > 0
                          ? `${getOfferAverageRating(o)} ★ (${o.ratings.length})`
                          : 'No ratings'}
                      </td>
                      <td>
                        {open === 0 ? (
                          <span className="badge badge-danger">Fully Booked</span>
                        ) : (
                          <span className="badge badge-success">{open} Open</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
