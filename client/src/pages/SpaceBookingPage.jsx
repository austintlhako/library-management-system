import { useState, useEffect } from 'react';

const LIBRARY_SPACES = [
  {
    id: 'quiet-pod-a',
    name: 'Quiet Study Pod A',
    floor: '1st Floor',
    capacity: '1 person',
    amenities: 'Desk lamp, power outlet, acoustic booth',
  },
  {
    id: 'reading-alcove-2f',
    name: 'Reading Alcove 2F',
    floor: '2nd Floor',
    capacity: '2 people',
    amenities: 'Natural light, reading chairs, power outlets',
  },
  {
    id: 'group-room-b',
    name: 'Group Study Room B',
    floor: '2nd Floor',
    capacity: '6 people',
    amenities: 'Whiteboard, conference table, Wi-Fi',
  },
  {
    id: 'media-suite',
    name: 'Media Collaboration Suite',
    floor: '3rd Floor',
    capacity: '8 people',
    amenities: '4K Display, HDMI/USB-C hub, whiteboard',
  },
  {
    id: 'archive-desk',
    name: 'Research & Archive Desk',
    floor: '3rd Floor',
    capacity: '1 person',
    amenities: 'Oversized reading table, reference access',
  },
];

const BOOKINGS_STORAGE_KEY = 'athenaeum_space_bookings';

function loadBookings() {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function SpaceBookingPage() {
  const todayStr = new Date().toISOString().split('T')[0];

  const [spaceId, setSpaceId] = useState(LIBRARY_SPACES[0].id);
  const [date, setDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [bookings, setBookings] = useState(loadBookings);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage errors
    }
  }, [bookings]);

  const selectedSpace = LIBRARY_SPACES.find((s) => s.id === spaceId);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);
    setConfirmation(null);

    if (!spaceId) {
      setError('Please select a library space.');
      return;
    }

    if (!date) {
      setError('Please choose a booking date.');
      return;
    }

    if (!startTime || !endTime) {
      setError('Please specify both a start time and an end time.');
      return;
    }

    if (endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    const newBooking = {
      id: `bk-${Date.now()}`,
      spaceId,
      spaceName: selectedSpace?.name || spaceId,
      floor: selectedSpace?.floor || '',
      date,
      startTime,
      endTime,
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
    };

    setBookings((prev) => [newBooking, ...prev]);
    setConfirmation(newBooking);
    setNotes('');
  };

  const handleCancelBooking = (bookingId) => {
    setBookings((prev) => prev.filter((item) => item.id !== bookingId));
    if (confirmation?.id === bookingId) {
      setConfirmation(null);
    }
  };

  return (
    <div className="container page-booking">
      <section className="hero-banner">
        <span className="hero-eyebrow">Protected Patron Service</span>
        <h1>Book a Library Study Space</h1>
        <p>
          Reserve a quiet pod, reading alcove, or group collaboration room for
          your upcoming study session.
        </p>
      </section>

      <div className="booking-layout">
        <section className="panel-card" aria-label="Space booking form">
          <h2 className="panel-title">Reservation Details</h2>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          {confirmation && (
            <div className="alert-success" role="status">
              <strong>Reservation confirmed!</strong> {confirmation.spaceName}{' '}
              is booked for {confirmation.date} from {confirmation.startTime} to{' '}
              {confirmation.endTime}.
            </div>
          )}

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="booking-space">Study Space</label>
              <select
                id="booking-space"
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                required
              >
                {LIBRARY_SPACES.map((space) => (
                  <option key={space.id} value={space.id}>
                    {space.name} ({space.floor} &bull; {space.capacity})
                  </option>
                ))}
              </select>
            </div>

            {selectedSpace && (
              <div className="space-preview">
                <span className="space-preview-title">
                  {selectedSpace.floor} &bull; Capacity:{' '}
                  {selectedSpace.capacity}
                </span>
                <span className="space-preview-amenities">
                  Amenities: {selectedSpace.amenities}
                </span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="booking-date">Date</label>
              <input
                id="booking-date"
                type="date"
                value={date}
                min={todayStr}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="time-grid">
              <div className="form-group">
                <label htmlFor="booking-start">Start Time</label>
                <input
                  id="booking-start"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="booking-end">End Time</label>
                <input
                  id="booking-end"
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="booking-notes">Session Notes (Optional)</label>
              <textarea
                id="booking-notes"
                rows="3"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Thesis research, group project review..."
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Confirm Space Reservation
            </button>
          </form>
        </section>

        <aside className="panel-card" aria-label="Your reservations">
          <div className="panel-header-row">
            <h2 className="panel-title">Your Reservations</h2>
            <span className="count-badge">{bookings.length}</span>
          </div>

          {bookings.length === 0 ? (
            <div className="empty-inline">
              <p>You have no upcoming study space reservations yet.</p>
            </div>
          ) : (
            <ul className="booking-list">
              {bookings.map((booking) => (
                <li key={booking.id} className="booking-item">
                  <div className="booking-item-info">
                    <strong>{booking.spaceName}</strong>
                    <span className="booking-item-time">
                      {booking.date} &bull; {booking.startTime} &ndash;{' '}
                      {booking.endTime}
                    </span>
                    {booking.notes && (
                      <span className="booking-item-notes">{booking.notes}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn-text-danger"
                    onClick={() => handleCancelBooking(booking.id)}
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
