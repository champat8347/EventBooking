import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const emptyForm = { name: '', date: '', capacity: '' };

export default function Admin() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/events', { params: { limit: 100 } });
      setEvents(data.events);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      if (editId) {
        await api.put(`/events/${editId}`, form);
        setMessage('Event updated successfully');
      } else {
        await api.post('/events', { ...form, capacity: Number(form.capacity) });
        setMessage('Event created successfully');
      }
      setForm(emptyForm);
      setEditId(null);
      setShowForm(false);
      fetchEvents();
    } catch (err) {
      setMessage(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (event) => {
    setEditId(event._id);
    setForm({
      name: event.name,
      date: new Date(event.date).toISOString().split('T')[0],
      capacity: event.capacity,
    });
    setShowForm(true);
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event? This cannot be undone.')) return;
    try {
      await api.delete(`/events/${id}`);
      setMessage('Event deleted');
      fetchEvents();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleExport = async () => {
    try {
      const { data } = await api.get('/bookings/export', { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bookings.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage('Export failed');
    }
  };

  const cancelEdit = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(false);
    setMessage('');
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Admin Panel</h1>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleExport}>⬇ Export CSV</button>
          <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditId(null); setForm(emptyForm); }}>
            + New Event
          </button>
        </div>
      </div>

      {message && (
        <div className={`alert ${message.includes('failed') || message.includes('Failed') ? 'alert-error' : 'alert-success'}`}>
          {message}
        </div>
      )}

      {/* Event Form */}
      {showForm && (
        <div className="card form-card">
          <h3>{editId ? 'Edit Event' : 'Create New Event'}</h3>
          <form onSubmit={handleSubmit} className="event-form">
            <div className="form-group">
              <label>Event Name</label>
              <input type="text" required placeholder="e.g. Tech Conference 2025"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Date</label>
                <input type="date" required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Capacity</label>
                <input type="number" required min="1" placeholder="100"
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : editId ? 'Update Event' : 'Create Event'}
              </button>
              <button type="button" className="btn btn-outline" onClick={cancelEdit}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Events Table */}
      {loading ? (
        <div className="loading">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="empty-state">No events yet. Create one above.</div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Date</th>
                <th>Capacity</th>
                <th>Available</th>
                <th>Booked</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event._id}>
                  <td><strong>{event.name}</strong></td>
                  <td>{new Date(event.date).toLocaleDateString()}</td>
                  <td>{event.capacity}</td>
                  <td>
                    <span className={`badge ${event.availableSeats > 0 ? 'badge-green' : 'badge-red'}`}>
                      {event.availableSeats}
                    </span>
                  </td>
                  <td>{event.capacity - event.availableSeats}</td>
                  <td className="table-actions">
                    <button className="btn btn-outline btn-sm" onClick={() => handleEdit(event)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(event._id)}>Delete</button>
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
