import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ start: '', end: '', page: 1, limit: 9 });
  const [loading, setLoading] = useState(true);
  const [bookingId, setBookingId] = useState(null);
  const [message, setMessage] = useState('');

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: filters.page, limit: filters.limit };
      if (filters.start) params.start = filters.start;
      if (filters.end) params.end = filters.end;
      const { data } = await api.get('/events', { params });
      setEvents(data.events);
      setPagination({ page: data.page, totalPages: data.totalPages, total: data.total });
    } catch {
      setMessage('Failed to load events');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleBook = async (eventId) => {
    setBookingId(eventId);
    setMessage('');
    try {
      await api.post(`/events/${eventId}/book`);
      setMessage('Booking confirmed!');
      fetchEvents();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Booking failed');
    } finally {
      setBookingId(null);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, page: 1 }));
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Upcoming Events</h1>
        <p>{pagination.total} events found</p>
      </div>

      {/* Filters */}
      <form className="filter-bar" onSubmit={handleFilter}>
        <div className="form-group">
          <label>From</label>
          <input type="date" value={filters.start}
            onChange={(e) => setFilters({ ...filters, start: e.target.value })} />
        </div>
        <div className="form-group">
          <label>To</label>
          <input type="date" value={filters.end}
            onChange={(e) => setFilters({ ...filters, end: e.target.value })} />
        </div>
        <button type="submit" className="btn btn-primary">Filter</button>
        <button type="button" className="btn btn-outline"
          onClick={() => setFilters({ start: '', end: '', page: 1, limit: 9 })}>
          Clear
        </button>
      </form>

      {message && <div className={`alert ${message.includes('confirmed') ? 'alert-success' : 'alert-error'}`}>{message}</div>}

      {loading ? (
        <div className="loading">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="empty-state">No events found for the selected range.</div>
      ) : (
        <div className="events-grid">
          {events.map((event) => (
            <div key={event._id} className="event-card">
              <div className="event-card-header">
                <h3>{event.name}</h3>
                <span className={`badge ${event.availableSeats > 0 ? 'badge-green' : 'badge-red'}`}>
                  {event.availableSeats > 0 ? `${event.availableSeats} seats left` : 'Sold out'}
                </span>
              </div>
              <div className="event-card-body">
                <p className="event-date">📅 {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <p className="event-capacity">👥 Capacity: {event.capacity}</p>
              </div>
              {user && (
                <div className="event-card-footer">
                  <button
                    className="btn btn-primary btn-full"
                    disabled={event.availableSeats === 0 || bookingId === event._id}
                    onClick={() => handleBook(event._id)}
                  >
                    {bookingId === event._id ? 'Booking...' : event.availableSeats === 0 ? 'Sold Out' : 'Book Now'}
                  </button>
                </div>
              )}
              {!user && (
                <div className="event-card-footer">
                  <a href="/login" className="btn btn-outline btn-full">Login to Book</a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button className="btn btn-outline btn-sm"
            disabled={filters.page <= 1}
            onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))}>
            ← Prev
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button className="btn btn-outline btn-sm"
            disabled={filters.page >= pagination.totalPages}
            onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
