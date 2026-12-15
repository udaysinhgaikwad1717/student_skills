import { STARTING_CREDITS } from '../data/seedData';
import {
  doIntervalsOverlap,
  hasSessionStarted,
  isAtLeastTwoHoursBefore,
  isPastTime,
} from './timeUtils';

export const MAX_ACTIVE_BOOKINGS = 3;

export function getMemberBalance(state, memberId) {
  const member = state.members.find((m) => m.id === memberId);
  const base = member ? member.startingCredits : STARTING_CREDITS;
  const ledgerSum = state.ledger
    .filter((tx) => tx.memberId === memberId)
    .reduce((acc, tx) => acc + tx.amount, 0);
  return base + ledgerSum;
}

export function getMemberLedger(state, memberId) {
  return state.ledger
    .filter((tx) => tx.memberId === memberId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getOfferAverageRating(offer) {
  if (!offer.ratings || offer.ratings.length === 0) return 0;
  const sum = offer.ratings.reduce((a, b) => a + b, 0);
  return Number((sum / offer.ratings.length).toFixed(1));
}

export function getOpenSlotsCount(offer) {
  return offer.slots.filter((s) => !s.bookedByBookingId && !isPastTime(s.startTime)).length;
}

function generateId(prefix) {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${stamp}${rand}`;
}

export function bookSession(state, { learnerId, offerId, slotId }) {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected member account not found.' };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer no longer exists.' };
  }

  if (offer.mentorId === learnerId) {
    return {
      ok: false,
      error: 'You cannot book your own skill offer. Switch to another member to test booking this offer.',
    };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found.' };
  }

  if (slot.bookedByBookingId) {
    return {
      ok: false,
      error: 'Slot unavailable: another learner has already booked this time slot.',
    };
  }

  if (isPastTime(slot.startTime)) {
    return {
      ok: false,
      error: 'Past-time booking blocked: this time slot has already started or passed.',
    };
  }

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  if (new Date(slot.startTime).getTime() - Date.now() > sevenDaysMs) {
    return {
      ok: false,
      error: 'Bookings are only permitted for slots within the next 7 days.',
    };
  }

  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached: you already have ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel one first.`,
    };
  }

  const overlapping = activeBookings.find((b) =>
    doIntervalsOverlap(b.startTime, b.duration, slot.startTime, offer.duration)
  );
  if (overlapping) {
    return {
      ok: false,
      error: `Time clash: overlaps with your existing session "${overlapping.skillTitle}" (${overlapping.id}).`,
    };
  }

  const currentBalance = getMemberBalance(state, learnerId);
  if (currentBalance < offer.creditCost) {
    return {
      ok: false,
      error: `Not enough credits: this session costs ${offer.creditCost} credits, but your balance is ${currentBalance}.`,
    };
  }

  const mentor = state.members.find((m) => m.id === offer.mentorId);
  const bookingId = generateId('BK');
  const txId = generateId('TX');
  const nowIso = new Date().toISOString();

  const newBooking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    skillTitle: offer.title,
    startTime: slot.startTime,
    duration: offer.duration,
    credits: offer.creditCost,
    status: 'Booked',
    rating: null,
    createdAt: nowIso,
  };

  const newTx = {
    id: txId,
    memberId: learnerId,
    type: 'Booking',
    amount: -offer.creditCost,
    bookingId,
    description: `Booked "${offer.title}" with ${mentor ? mentor.name : 'Mentor'}`,
    date: nowIso,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, bookedByBookingId: bookingId } : s
          ),
        }
  );

  return {
    ok: true,
    booking: newBooking,
    message: `Confirmed! Booking ID ${bookingId} created (${offer.creditCost} credits deducted).`,
    state: {
      ...state,
      offers: nextOffers,
      bookings: [newBooking, ...state.bookings],
      ledger: [newTx, ...state.ledger],
    },
  };
}

export function cancelSession(state, { bookingId, actorMemberId }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking record not found.' };
  }

  if (booking.learnerId !== actorMemberId) {
    return { ok: false, error: 'Only the learner who booked this session can cancel it.' };
  }

  if (booking.status !== 'Booked') {
    return {
      ok: false,
      error: `Cannot cancel: session is already marked as ${booking.status}.`,
    };
  }

  const fullRefundEligible = isAtLeastTwoHoursBefore(booking.startTime);
  const refundAmount = fullRefundEligible
    ? booking.credits
    : Math.floor(booking.credits * 0.5);

  const nowIso = new Date().toISOString();
  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Cancelled', cancelledAt: nowIso } : b
  );

  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId ? { ...s, bookedByBookingId: null } : s
          ),
        }
  );

  const nextLedger = [...state.ledger];
  nextLedger.unshift({
    id: generateId('TX'),
    memberId: booking.learnerId,
    type: 'Refund',
    amount: refundAmount,
    bookingId: booking.id,
    description: fullRefundEligible
      ? `Full refund (≥2h notice) for "${booking.skillTitle}"`
      : `50% rounded-down refund (<2h notice) for "${booking.skillTitle}"`,
    date: nowIso,
  });

  return {
    ok: true,
    refundAmount,
    fullRefundEligible,
    message: fullRefundEligible
      ? `Session cancelled (≥2 hrs before start). Full refund of ${refundAmount} credit(s) issued and slot reopened.`
      : `Late cancellation (<2 hrs before start). 50% rounded-down refund of ${refundAmount} credit(s) issued and slot reopened.`,
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      ledger: nextLedger,
    },
  };
}

export function completeSession(state, { bookingId, mentorId }) {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== mentorId) {
    return { ok: false, error: 'Unauthorized: you are not the mentor for this session.' };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, error: 'Cannot complete a Cancelled session.' };
  }

  if (booking.status === 'Completed') {
    return { ok: false, error: 'This session has already been marked Completed.' };
  }

  if (!hasSessionStarted(booking.startTime)) {
    return {
      ok: false,
      error: 'Too early: a session can only be marked Completed after its scheduled start time.',
    };
  }

  const learner = state.members.find((m) => m.id === booking.learnerId);
  const nowIso = new Date().toISOString();

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, status: 'Completed', completedAt: nowIso } : b
  );

  const earningTx = {
    id: generateId('TX'),
    memberId: mentorId,
    type: 'Earning',
    amount: booking.credits,
    bookingId: booking.id,
    description: `Earned for teaching "${booking.skillTitle}" to ${
      learner ? learner.name : 'Learner'
    }`,
    date: nowIso,
  };

  return {
    ok: true,
    message: `Session ${booking.id} completed! +${booking.credits} credits added to your wallet.`,
    state: {
      ...state,
      bookings: nextBookings,
      ledger: [earningTx, ...state.ledger],
    },
  };
}

export function rateSession(state, { bookingId, learnerId, rating }) {
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return { ok: false, error: 'Rating must be a whole number between 1 and 5.' };
  }

  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, error: 'Only the learner of this session can rate it.' };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, error: 'You can only rate a session after it is Completed.' };
  }

  if (booking.rating !== null && booking.rating !== undefined) {
    return { ok: false, error: 'Rating already submitted: each completed session can be rated only once.' };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id === bookingId ? { ...b, rating: numericRating } : b
  );

  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId ? { ...o, ratings: [...o.ratings, numericRating] } : o
  );

  return {
    ok: true,
    message: `Thank you! Rated "${booking.skillTitle}" ${numericRating}/5 stars.`,
    state: {
      ...state,
      bookings: nextBookings,
      offers: nextOffers,
    },
  };
}

export function createSkillOffer(
  state,
  { mentorId, title, description, category, level, duration, creditCost, slotTimes }
) {
  const cleanTitle = (title || '').trim();
  const cleanDesc = (description || '').trim();
  const cleanCategory = (category || '').trim();
  const validLevels = ['Beginner', 'Intermediate', 'Advanced'];
  const numDuration = Number(duration);
  const numCredits = Number(creditCost);

  if (cleanTitle.length < 3) {
    return { ok: false, error: 'Skill title must be at least 3 characters long.' };
  }
  if (!cleanCategory) {
    return { ok: false, error: 'Please select a valid category.' };
  }
  if (!validLevels.includes(level)) {
    return { ok: false, error: 'Level must be Beginner, Intermediate, or Advanced.' };
  }
  if (![30, 60].includes(numDuration)) {
    return { ok: false, error: 'Duration must be 30 or 60 minutes.' };
  }
  if (!Number.isInteger(numCredits) || numCredits < 1 || numCredits > 5) {
    return { ok: false, error: 'Credit cost must be an integer between 1 and 5.' };
  }
  if (!Array.isArray(slotTimes) || slotTimes.length === 0) {
    return { ok: false, error: 'You must add at least one available time slot.' };
  }

  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const parsedSlots = [];

  for (const rawTime of slotTimes) {
    const dt = new Date(rawTime);
    if (Number.isNaN(dt.getTime())) {
      return { ok: false, error: 'One or more time slots contain an invalid date/time.' };
    }
    const iso = dt.toISOString();
    if (isPastTime(iso)) {
      return { ok: false, error: 'All new time slots must be in the future.' };
    }
    if (dt.getTime() - Date.now() > sevenDaysMs) {
      return { ok: false, error: 'Time slots must be scheduled within the next 7 days.' };
    }
    const dup = parsedSlots.some((s) => s.startTime === iso);
    if (dup) {
      return { ok: false, error: 'Duplicate time slots are not allowed.' };
    }
    parsedSlots.push({
      id: generateId('SLOT'),
      startTime: iso,
      bookedByBookingId: null,
    });
  }

  parsedSlots.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  const newOffer = {
    id: generateId('OFF'),
    mentorId,
    title: cleanTitle,
    description:
      cleanDesc || `Hands-on ${numDuration}-minute ${level.toLowerCase()} peer coaching session.`,
    category: cleanCategory,
    level,
    duration: numDuration,
    creditCost: numCredits,
    ratings: [],
    slots: parsedSlots,
  };

  return {
    ok: true,
    offer: newOffer,
    message: `Published "${cleanTitle}" with ${parsedSlots.length} available slot(s).`,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
  };
}

export function updateMemberProfile(state, { memberId, name, major, bio, learningGoals }) {
  const cleanName = (name || '').trim();
  const cleanMajor = (major || '').trim();
  const cleanBio = (bio || '').trim();

  if (cleanName.length < 2) {
    return { ok: false, error: 'Display name must be at least 2 characters.' };
  }
  if (cleanMajor.length < 2) {
    return { ok: false, error: 'Academic major / department is required.' };
  }

  const nextMembers = state.members.map((m) =>
    m.id === memberId
      ? {
          ...m,
          name: cleanName,
          major: cleanMajor,
          bio: cleanBio,
          learningGoals: Array.isArray(learningGoals) ? learningGoals : m.learningGoals || [],
        }
      : m
  );

  return {
    ok: true,
    message: 'Profile details saved.',
    state: {
      ...state,
      members: nextMembers,
    },
  };
}

export function addSlotToOffer(state, { mentorId, offerId, rawTime }) {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, error: 'Skill offer not found.' };
  }
  if (offer.mentorId !== mentorId) {
    return { ok: false, error: 'You can only manage slots on your own skill offers.' };
  }

  const dt = new Date(rawTime);
  if (Number.isNaN(dt.getTime())) {
    return { ok: false, error: 'Please choose a valid date and time.' };
  }
  const iso = dt.toISOString();
  if (isPastTime(iso)) {
    return { ok: false, error: 'New slot must be in the future.' };
  }
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  if (dt.getTime() - Date.now() > sevenDaysMs) {
    return { ok: false, error: 'New slot must be within the next 7 days.' };
  }
  if (offer.slots.some((s) => s.startTime === iso)) {
    return { ok: false, error: 'This exact time slot already exists on the offer.' };
  }

  const newSlot = {
    id: generateId('SLOT'),
    startTime: iso,
    bookedByBookingId: null,
  };

  const nextOffers = state.offers.map((o) =>
    o.id === offerId
      ? {
          ...o,
          slots: [...o.slots, newSlot].sort(
            (a, b) => new Date(a.startTime) - new Date(b.startTime)
          ),
        }
      : o
  );

  return {
    ok: true,
    message: `Added new slot to "${offer.title}".`,
    state: {
      ...state,
      offers: nextOffers,
    },
  };
}
