import React, { useEffect, useState } from 'react';
import { UserCheck, Plus, Calendar } from 'lucide-react';
import {
  formatDateTime,
  isPastTime,
  toLocalDateTimeInput,
} from '../utils/timeUtils';
import { getOfferAverageRating, getOpenSlotsCount } from '../utils/skillSwapEngine';

const ALL_SKILLS = [
  'Programming',
  'Design',
  'Data & AI',
  'Music',
  'Languages',
  'Business',
  'Communication',
];

export default function ProfileView({
  member,
  balance,
  rollNumber,
  offers,
  onUpdateProfile,
  onAddSlotToOffer,
}) {
  const [name, setName] = useState(member.name);
  const [major, setMajor] = useState(member.major);
  const [bio, setBio] = useState(member.bio);
  const [learningGoals, setLearningGoals] = useState(member.learningGoals || ['Programming', 'Design']);

  const [selectedOfferId, setSelectedOfferId] = useState('');
  const [newSlotTime, setNewSlotTime] = useState(() => {
    const d = new Date(Date.now() + 48 * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return toLocalDateTimeInput(d);
  });

  const myOffers = offers.filter((o) => o.mentorId === member.id);

  useEffect(() => {
    setName(member.name);
    setMajor(member.major);
    setBio(member.bio);
    setLearningGoals(member.learningGoals || ['Programming', 'Design']);
    const firstOffer = offers.find((o) => o.mentorId === member.id);
    setSelectedOfferId(firstOffer ? firstOffer.id : '');
  }, [member, offers]);

  const toggleGoal = (cat) => {
    setLearningGoals((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    onUpdateProfile({ name, major, bio, learningGoals });
  };

  const handleAddSlotSubmit = (e) => {
    e.preventDefault();
    if (!selectedOfferId) return;
    onAddSlotToOffer(selectedOfferId, newSlotTime);
  };

  return (
    <div className="two-col">
      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Student Profile & Preferences</h2>
        </div>

        <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="input-group">
            <label htmlFor="prof-name">Display Name *</label>
            <input
              id="prof-name"
              className="control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="prof-major">Academic Major & Year *</label>
            <input
              id="prof-major"
              className="control"
              value={major}
              onChange={(e) => setMajor(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="prof-bio">Mentor & Learner Bio</label>
            <textarea
              id="prof-bio"
              className="control"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Skills You Want to Learn</label>
            <div className="filter-pills">
              {ALL_SKILLS.map((cat) => {
                const active = learningGoals.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-pill ${active ? 'active' : ''}`}
                    onClick={() => toggleGoal(cat)}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-subtle)',
              padding: '10px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: 12.5,
              color: 'var(--text-secondary)',
            }}
          >
            <div>Student Roll Number: <strong style={{ fontFamily: 'monospace' }}>{rollNumber || '2601030046'}</strong></div>
            <div style={{ marginTop: 4 }}>Current Wallet Balance: <strong>{balance} Time Credits</strong></div>
          </div>

          <button type="submit" className="btn btn-primary">
            <UserCheck size={16} />
            <span>Save Profile Changes</span>
          </button>
        </form>
      </div>

      <div>
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Add Availability Slot to Existing Offer</h2>
              <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Expand your teaching calendar within the next 7 days
              </p>
            </div>
          </div>

          {myOffers.length === 0 ? (
            <div className="empty-state" style={{ padding: 20 }}>
              <p>You have no published offers yet. Create one in the Mentor Desk.</p>
            </div>
          ) : (
            <form
              onSubmit={handleAddSlotSubmit}
              style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr auto', gap: 10, alignItems: 'end' }}
            >
              <div className="input-group">
                <label htmlFor="slot-offer-select">Select Your Offer</label>
                <select
                  id="slot-offer-select"
                  className="control"
                  value={selectedOfferId}
                  onChange={(e) => setSelectedOfferId(e.target.value)}
                >
                  {myOffers.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.title} ({o.duration}m)
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="extra-slot-dt">New Date & Time</label>
                <input
                  id="extra-slot-dt"
                  className="control"
                  type="datetime-local"
                  value={newSlotTime}
                  onChange={(e) => setNewSlotTime(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                <Plus size={16} />
                <span>Add Slot</span>
              </button>
            </form>
          )}
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Your Published Skill Catalog ({myOffers.length})</h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {myOffers.map((offer) => {
              const openCount = getOpenSlotsCount(offer);
              return (
                <div
                  key={offer.id}
                  style={{
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    padding: 14,
                    background: 'var(--bg-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <span className="badge badge-cat" style={{ marginRight: 6 }}>
                        {offer.category}
                      </span>
                      <span className="badge badge-level">{offer.level}</span>
                      <h4 style={{ fontSize: 15, fontWeight: 700, marginTop: 6 }}>{offer.title}</h4>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 800, color: 'var(--primary)' }}>
                        {offer.creditCost} Credits
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        ★ {offer.ratings.length > 0 ? getOfferAverageRating(offer) : 'New'} •{' '}
                        {openCount} open
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                    {offer.slots.map((s) => {
                      const taken = Boolean(s.bookedByBookingId);
                      const past = isPastTime(s.startTime);
                      return (
                        <span
                          key={s.id}
                          className={`badge ${
                            taken ? 'badge-danger' : past ? 'badge-warning' : 'badge-success'
                          }`}
                        >
                          <Calendar size={11} />
                          {formatDateTime(s.startTime)} ({taken ? 'Booked' : past ? 'Past' : 'Open'})
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
