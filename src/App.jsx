import React, { useEffect, useMemo, useState } from 'react';
import { createInitialSeedData } from './data/seedData';
import {
  addSlotToOffer,
  bookSession,
  cancelSession,
  completeSession,
  createSkillOffer,
  getMemberBalance,
  getMemberLedger,
  rateSession,
  updateMemberProfile,
} from './utils/skillSwapEngine';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ToastContainer from './components/Toast';
import BookingModal from './components/BookingModal';
import MentorProfileModal from './components/MentorProfileModal';
import DashboardView from './components/DashboardView';
import MarketplaceView from './components/MarketplaceView';
import WalletView from './components/WalletView';
import MySessionsView from './components/MySessionsView';
import MentorDeskView from './components/MentorDeskView';
import CalendarLeaderboardView from './components/CalendarLeaderboardView';
import ProfileView from './components/ProfileView';

const STORAGE_KEY = 'skillswap_app_state_v1';
const THEME_KEY = 'skillswap_dark_mode_v1';

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.offers)) {
        return {
          ...parsed,
          rollNumber: parsed.rollNumber && parsed.rollNumber !== '2026CS1042' ? parsed.rollNumber : '2601030046',
        };
      }
    }
  } catch (err) {
    console.error('Failed to read SkillSwap state from LocalStorage:', err);
  }
  return createInitialSeedData();
}

export default function App() {
  const [appState, setAppState] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [bookingOfferId, setBookingOfferId] = useState(null);
  const [profileMentorId, setProfileMentorId] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem(THEME_KEY) === 'true');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (err) {
      console.error('Failed to persist SkillSwap state:', err);
    }
  }, [appState]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem(THEME_KEY, String(darkMode));
  }, [darkMode]);

  const notify = (type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const activeMember = useMemo(
    () =>
      appState.members.find((m) => m.id === appState.activeMemberId) || appState.members[0],
    [appState.members, appState.activeMemberId]
  );

  const balance = useMemo(
    () => getMemberBalance(appState, activeMember.id),
    [appState, activeMember.id]
  );

  const memberLedger = useMemo(
    () => getMemberLedger(appState, activeMember.id),
    [appState, activeMember.id]
  );

  const activeBookingsCount = useMemo(
    () =>
      appState.bookings.filter(
        (b) => b.learnerId === activeMember.id && b.status === 'Booked'
      ).length,
    [appState.bookings, activeMember.id]
  );

  const mentorPendingCount = useMemo(
    () =>
      appState.bookings.filter(
        (b) => b.mentorId === activeMember.id && b.status === 'Booked'
      ).length,
    [appState.bookings, activeMember.id]
  );

  const selectedOfferForModal = useMemo(
    () => appState.offers.find((o) => o.id === bookingOfferId) || null,
    [appState.offers, bookingOfferId]
  );

  const selectedMentorForModal = useMemo(
    () => appState.members.find((m) => m.id === profileMentorId) || null,
    [appState.members, profileMentorId]
  );

  const handleSelectMember = (memberId) => {
    setAppState((prev) => ({ ...prev, activeMemberId: memberId }));
    const m = appState.members.find((item) => item.id === memberId);
    if (m) notify('success', `Switched active member to ${m.name}`);
  };

  const handleRollNumberChange = (val) => {
    setAppState((prev) => ({ ...prev, rollNumber: val }));
  };

  const handleConfirmBooking = (offerId, slotId) => {
    const result = bookSession(appState, {
      learnerId: activeMember.id,
      offerId,
      slotId,
    });
    if (!result.ok) {
      notify('error', result.error);
      return;
    }
    setAppState(result.state);
    setBookingOfferId(null);
    notify('success', result.message);
  };

  const handleCancelSession = (bookingId) => {
    const result = cancelSession(appState, {
      bookingId,
      actorMemberId: activeMember.id,
    });
    if (!result.ok) {
      notify('error', result.error);
      return;
    }
    setAppState(result.state);
    notify('success', result.message);
  };

  const handleCompleteSession = (bookingId) => {
    const result = completeSession(appState, {
      bookingId,
      mentorId: activeMember.id,
    });
    if (!result.ok) {
      notify('error', result.error);
      return;
    }
    setAppState(result.state);
    notify('success', result.message);
  };

  const handleRateSession = (bookingId, rating) => {
    const result = rateSession(appState, {
      bookingId,
      learnerId: activeMember.id,
      rating,
    });
    if (!result.ok) {
      notify('error', result.error);
      return;
    }
    setAppState(result.state);
    notify('success', result.message);
  };

  const handleCreateOffer = (payload) => {
    const result = createSkillOffer(appState, {
      mentorId: activeMember.id,
      ...payload,
    });
    if (!result.ok) {
      notify('error', result.error);
      return false;
    }
    setAppState(result.state);
    notify('success', result.message);
    return true;
  };

  const handleUpdateProfile = (payload) => {
    const result = updateMemberProfile(appState, {
      memberId: activeMember.id,
      ...payload,
    });
    if (!result.ok) {
      notify('error', result.error);
      return;
    }
    setAppState(result.state);
    notify('success', result.message);
  };

  const handleAddSlotToOffer = (offerId, rawTime) => {
    const result = addSlotToOffer(appState, {
      mentorId: activeMember.id,
      offerId,
      rawTime,
    });
    if (!result.ok) {
      notify('error', result.error);
      return;
    }
    setAppState(result.state);
    notify('success', result.message);
  };

  const handleResetDemo = () => {
    const fresh = createInitialSeedData();
    setAppState(fresh);
    setBookingOfferId(null);
    setProfileMentorId(null);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('success', 'Demo reset complete! All wallets, offers, and sessions restored.');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeBookingsCount={activeBookingsCount}
        mentorPendingCount={mentorPendingCount}
        rollNumber={appState.rollNumber}
        onRollNumberChange={handleRollNumberChange}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onResetDemo={handleResetDemo}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
      />

      <div className="main-wrapper">
        <Header
          activeTab={activeTab}
          members={appState.members}
          activeMemberId={activeMember.id}
          onSelectMember={handleSelectMember}
          balance={balance}
          rollNumber={appState.rollNumber}
          onOpenWallet={() => setActiveTab('wallet')}
          onOpenMobileMenu={() => setMobileMenuOpen((o) => !o)}
        />

        <main className="content-area">
          {activeTab === 'dashboard' && (
            <DashboardView
              activeMember={activeMember}
              balance={balance}
              ledger={memberLedger}
              offers={appState.offers}
              bookings={appState.bookings}
              members={appState.members}
              rollNumber={appState.rollNumber}
              onNavigate={setActiveTab}
              onOpenMentorProfile={(id) => setProfileMentorId(id)}
            />
          )}

          {activeTab === 'marketplace' && (
            <MarketplaceView
              offers={appState.offers}
              members={appState.members}
              bookings={appState.bookings}
              activeMemberId={activeMember.id}
              rollNumber={appState.rollNumber}
              onSelectOfferToBook={(offer) => setBookingOfferId(offer.id)}
              onOpenMentorProfile={(id) => setProfileMentorId(id)}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView
              member={activeMember}
              balance={balance}
              ledger={memberLedger}
            />
          )}

          {activeTab === 'sessions' && (
            <MySessionsView
              bookings={appState.bookings}
              members={appState.members}
              activeMemberId={activeMember.id}
              onCancelSession={handleCancelSession}
              onRateSession={handleRateSession}
              onOpenMentorProfile={(id) => setProfileMentorId(id)}
            />
          )}

          {activeTab === 'mentor' && (
            <MentorDeskView
              activeMemberId={activeMember.id}
              members={appState.members}
              offers={appState.offers}
              bookings={appState.bookings}
              onCreateOffer={handleCreateOffer}
              onCompleteSession={handleCompleteSession}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarLeaderboardView
              members={appState.members}
              offers={appState.offers}
              bookings={appState.bookings}
              activeMemberId={activeMember.id}
              onOpenMentorProfile={(id) => setProfileMentorId(id)}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              member={activeMember}
              balance={balance}
              rollNumber={appState.rollNumber}
              offers={appState.offers}
              onUpdateProfile={handleUpdateProfile}
              onAddSlotToOffer={handleAddSlotToOffer}
            />
          )}
        </main>
      </div>

      {selectedOfferForModal && (
        <BookingModal
          offer={selectedOfferForModal}
          mentor={appState.members.find((m) => m.id === selectedOfferForModal.mentorId)}
          activeMember={activeMember}
          balance={balance}
          activeBookingsCount={activeBookingsCount}
          onClose={() => setBookingOfferId(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}

      {selectedMentorForModal && (
        <MentorProfileModal
          mentor={selectedMentorForModal}
          offers={appState.offers}
          bookings={appState.bookings}
          activeMemberId={activeMember.id}
          onClose={() => setProfileMentorId(null)}
          onSelectOfferToBook={(offer) => setBookingOfferId(offer.id)}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
