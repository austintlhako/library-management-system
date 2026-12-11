import { useState, useEffect, useCallback } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function SpaceBookingPage() {
  const todayStr = new Date().toISOString().split('T')[0];

  const [spaces, setSpaces] = useState([]);
  const [spacesLoading, setSpacesLoading] = useState(true);
  const [spaceId, setSpaceId] = useState('');
  const [date, setDate] = useState(todayStr);
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('12:00');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/bookings/me`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (response.ok) {
        const data = await response.json();
        setBookings(Array.isArray(data) ? data : []);
      }
    } catch {
      // Non-blocking: reservations list stays empty on network failure
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchSpaces() {
      setSpacesLoading(true);
      try {
        const response = await fetch(`${API_URL}/bookings/spaces`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error('Failed to load study spaces');
        }
        const data = await response.json();
        const list = Array.isArray(data) ? data : [];
        setSpaces(list);
        if (list.length > 0) {
          setSpaceId((prev) => prev || list[0].id);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load library spaces from server.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setSpacesLoading(false);
        }
      }
    }

    fetchSpaces();
    loadBookings();

    return () => controller.abort();
  }, [loadBookings]);

  const selectedSpace = spaces.find((s) => s.id === spaceId);

  const handleSubmit = async (e) => {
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

    setSubmitting(true);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          spaceId,
          date,
          startTime,
          endTime,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = Array.isArray(data.message)
          ? data.message.join(', ')
          : data.message || 'Unable to create booking.';
        throw new Error(message);
      }

      setConfirmation(data);
      setBookings((prev) => [data, ...prev]);
      setNotes('');
    } catch (err) {
      setError(err.message || 'Failed to reserve study space.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (response.ok) {
        const updated = await response.json();
        setBookings((prev) =>
          prev.map((item) => (item.id === bookingId ? updated : item)),
        );
      }
    } catch {
      // Ignore network cancellation errors
    }
  };

  const formatTime = (isoOrTime) => {
    if (!isoOrTime) return '';
    const d = new Date(isoOrTime);
    if (Number.isNaN(d.getTime())) return isoOrTime;
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (isoOrDate) => {
    if (!isoOrDate) return '';
    const d = new Date(isoOrDate);
    if (Number.isNaN(d.getTime())) return isoOrDate;
    return d.toLocaleDateString();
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
              <strong>Reservation confirmed!</strong>{' '}
              {confirmation.space?.name || 'Study space'} is booked for{' '}
              {formatDate(confirmation.date)} from{' '}
              {formatTime(confirmation.startTime)} to{' '}
              {formatTime(confirmation.endTime)}.
            </div>
          )}

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="booking-space">Study Space</label>
              <select
                id="booking-space"
                value={spaceId}
                onChange={(e) => setSpaceId(e.target.value)}
                disabled={spacesLoading || spaces.length === 0}
                required
              >
                {spacesLoading && <option value="">Loading spaces...</option>}
                {!spacesLoading && spaces.length === 0 && (
                  <option value="">No study spaces available</option>
                )}
                {spaces.map((space) => (
                  <option key={space.id} value={space.id}>
                    {space.name}
                    {space.floor ? ` (${space.floor}` : ' ('}
                    {` • ${space.capacity} ${space.capacity === 1 ? 'person' : 'people'})`}
                  </option>
                ))}
              </select>
            </div>

            {selectedSpace && (
              <div className="space-preview">
                <span className="space-preview-title">
                  {selectedSpace.floor || 'Library'} &bull; Capacity:{' '}
                  {selectedSpace.capacity}{' '}
                  {selectedSpace.capacity === 1 ? 'person' : 'people'}
                </span>
                {selectedSpace.amenities && (
                  <span className="space-preview-amenities">
                    Amenities: {selectedSpace.amenities}
                  </span>
                )}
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

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={submitting || spacesLoading || !spaceId}
            >
              {submitting ? 'Reserving...' : 'Confirm Space Reservation'}
            </button>
          </form>
        </section>

        <aside className="panel-card" aria-label="Your reservations">
          <div className="panel-header-row">
            <h2 className="panel-title">Your Reservations</h2>
            <span className="count-badge">{bookings.length}</span>
          </div>

          {bookingsLoading ? (
            <div className="empty-inline">
              <p>Loading your reservations...</p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="empty-inline">
              <p>You have no upcoming study space reservations yet.</p>
            </div>
          ) : (
            <ul className="booking-list">
              {bookings.map((booking) => (
                <li key={booking.id} className="booking-item">
                  <div className="booking-item-info">
                    <strong>{booking.space?.name || 'Study Space'}</strong>
                    <span className="booking-item-time">
                      {formatDate(booking.date)} &bull;{' '}
                      {formatTime(booking.startTime)} &ndash;{' '}
                      {formatTime(booking.endTime)} ({booking.status})
                    </span>
                    {booking.notes && (
                      <span className="booking-item-notes">{booking.notes}</span>
                    )}
                  </div>
                  {booking.status === 'CONFIRMED' && (
                    <button
                      type="button"
                      className="btn-text-danger"
                      onClick={() => handleCancelBooking(booking.id)}
                    >
                      Cancel
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
