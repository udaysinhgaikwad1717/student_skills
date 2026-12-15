import React, { useMemo, useState } from 'react';
import {
  Search,
  Star,
  Clock,
  User,
  CalendarPlus,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { getOfferAverageRating, getOpenSlotsCount } from '../utils/skillSwapEngine';

export default function MarketplaceView({
  offers,
  members,
  bookings,
  activeMemberId,
  rollNumber,
  onSelectOfferToBook,
  onOpenMentorProfile,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(offers.map((o) => o.category))).sort();
    return ['All', ...unique];
  }, [offers]);

  const preferredCategories = useMemo(() => {
    const cats = new Set();
    const currentMember = memberMap[activeMemberId];
    (currentMember?.learningGoals || []).forEach((g) => cats.add(g));
    bookings
      .filter((b) => b.learnerId === activeMemberId)
      .forEach((b) => {
        const matchedOffer = offers.find((o) => o.id === b.offerId);
        if (matchedOffer) cats.add(matchedOffer.category);
      });
    return cats;
  }, [bookings, activeMemberId, offers, memberMap]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return offers
      .filter((offer) => {
        const mentorName = (memberMap[offer.mentorId]?.name || '').toLowerCase();
        const matchesSearch =
          !q ||
          offer.title.toLowerCase().includes(q) ||
          mentorName.includes(q) ||
          offer.category.toLowerCase().includes(q);
        const matchesCategory =
          categoryFilter === 'All' || offer.category === categoryFilter;
        const matchesLevel = levelFilter === 'All' || offer.level === levelFilter;
        const openCount = getOpenSlotsCount(offer);
        const matchesAvailability =
          availabilityFilter === 'All' ||
          (availabilityFilter === 'Open' && openCount > 0) ||
          (availabilityFilter === 'Full' && openCount === 0);

        return matchesSearch && matchesCategory && matchesLevel && matchesAvailability;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
        if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
        if (sortBy === 'rating-desc')
          return getOfferAverageRating(b) - getOfferAverageRating(a);
        if (sortBy === 'rating-asc')
          return getOfferAverageRating(a) - getOfferAverageRating(b);
        return 0;
      });
  }, [offers, memberMap, searchQuery, categoryFilter, levelFilter, availabilityFilter, sortBy]);

  return (
    <div>
      <section className="hero-banner">
        <div>
          <div className="hero-tag">
            <Sparkles size={13} />
            <span>Teach 1 Hour • Learn 1 Hour • Keep Every Credit Honest</span>
          </div>
          <h2 className="hero-title">Peer-to-Peer Student Skill Exchange</h2>
          <p className="hero-desc">
            Click any mentor name to inspect their profile and ratings, or filter by category,
            level, and open availability.
          </p>
        </div>

        <div className="hero-roll-card">
          <span>Submitted By • Roll Number</span>
          <strong>{rollNumber || '2601030046'}</strong>
        </div>
      </section>

      <div className="panel">
        <div className="filters-bar" style={{ marginBottom: 0 }}>
          <div className="input-group">
            <label htmlFor="market-search">Search Skill or Mentor</label>
            <div className="search-wrap">
              <Search size={16} />
              <input
                id="market-search"
                className="control"
                type="text"
                placeholder="e.g., React, Figma, Priya, Guitar..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="category-filter">Category</label>
            <select
              id="category-filter"
              className="control"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="level-filter">Skill Level</label>
            <select
              id="level-filter"
              className="control"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="availability-filter">Availability</label>
            <select
              id="availability-filter"
              className="control"
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open Slots Only</option>
              <option value="Full">Fully Booked</option>
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="sort-select">Sort By</label>
            <select
              id="sort-select"
              className="control"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="rating-desc">Rating: High to Low</option>
              <option value="rating-asc">Rating: Low to High</option>
              <option value="cost-asc">Credit Cost: Low to High</option>
              <option value="cost-desc">Credit Cost: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 14,
          fontSize: 13,
          color: 'var(--text-muted)',
        }}
      >
        <span>
          Showing <strong>{filteredOffers.length}</strong> of <strong>{offers.length}</strong>{' '}
          skill offers
        </span>
        {(searchQuery ||
          categoryFilter !== 'All' ||
          levelFilter !== 'All' ||
          availabilityFilter !== 'All') && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setLevelFilter('All');
              setAvailabilityFilter('All');
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {filteredOffers.length === 0 ? (
        <div className="panel empty-state">
          <h4>No matching skill offers found</h4>
          <p>Try adjusting your search keywords or resetting the filters.</p>
        </div>
      ) : (
        <div className="offers-grid">
          {filteredOffers.map((offer) => {
            const mentor = memberMap[offer.mentorId];
            const avgRating = getOfferAverageRating(offer);
            const openSlots = getOpenSlotsCount(offer);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === activeMemberId;
            const isRecommended =
              !isOwnOffer && !isFullyBooked && preferredCategories.has(offer.category);

            return (
              <article
                key={offer.id}
                className={`offer-card ${isRecommended ? 'recommended' : ''}`}
              >
                <div>
                  <div className="offer-top">
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-cat">{offer.category}</span>
                      <span className="badge badge-level">{offer.level}</span>
                      {isRecommended && (
                        <span className="badge badge-success">Recommended</span>
                      )}
                    </div>

                    {isFullyBooked ? (
                      <span className="badge badge-danger">Fully Booked</span>
                    ) : (
                      <span className="badge badge-success">
                        {openSlots} {openSlots === 1 ? 'Slot' : 'Slots'} Open
                      </span>
                    )}
                  </div>

                  <h3 className="offer-title">{offer.title}</h3>
                  <p className="offer-desc">{offer.description}</p>

                  <div className="offer-meta">
                    <div className="meta-item">
                      <User size={14} color="var(--primary)" />
                      <button
                        type="button"
                        className="mentor-link"
                        onClick={() => onOpenMentorProfile(offer.mentorId)}
                        title="View Mentor Profile"
                      >
                        {mentor?.name || 'Unknown Mentor'}
                      </button>
                    </div>
                    <div className="meta-item">
                      <Clock size={14} color="var(--secondary)" />
                      <span>{offer.duration} mins</span>
                    </div>
                    <div className="meta-item">
                      <Star size={14} color="#f59e0b" fill="#f59e0b" />
                      <span>
                        {offer.ratings.length > 0
                          ? `${avgRating} (${offer.ratings.length})`
                          : 'New (No ratings)'}
                      </span>
                    </div>
                    <div className="meta-item">
                      <CheckCircle size={14} color="var(--success)" />
                      <span>1-on-1 Live</span>
                    </div>
                  </div>
                </div>

                <div className="offer-footer">
                  <div className="credit-tag">
                    {offer.creditCost} {offer.creditCost === 1 ? 'Credit' : 'Credits'}{' '}
                    <span>/ session</span>
                  </div>

                  {isOwnOffer ? (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled
                      title="Members cannot book their own skill offer"
                    >
                      Your Offer
                    </button>
                  ) : isFullyBooked ? (
                    <button type="button" className="btn btn-secondary btn-sm" disabled>
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => onSelectOfferToBook(offer)}
                    >
                      <CalendarPlus size={14} />
                      <span>Book Slot</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
