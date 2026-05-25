import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(data.bookings);
    } catch {
      setMessage('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    try {
      await api.delete(`/bookings/${id}`);
      setMessage('Booking cancelled');
      fetchBookings();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to cancel');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Bookings</h1>
      </div>

      {message && <div className={`alert ${message.includes('cancelled') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

      {loading ? (
        <div className="loading">Loading...</div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>You haven't booked any events yet.</p>
          <a href="/" className="btn btn-primary">Browse Events</a>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Seats Left</th>
                <th>Booked On</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td><strong>{b.event?.name}</strong></td>
                  <td>{b.event?.date ? new Date(b.event.date).toLocaleDateString() : '—'}</td>
                  <td>
                    <span className={`badge ${b.event?.availableSeats > 0 ? 'badge-green' : 'badge-red'}`}>
                      {b.event?.availableSeats ?? '—'}
                    </span>
                  </td>
                  <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(b._id)}>
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
