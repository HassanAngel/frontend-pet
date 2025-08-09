import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';

export default function BookAppointmentForm() {
  const { token, user } = useAuth();
  const [pets, setPets] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ petId: '', serviceId: '', date: '', time: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [petsRes, servicesRes] = await Promise.all([
          fetch('/api/pets', { headers: { Authorization: `Bearer ${token}` } }),
          fetch('/api/services'),
        ]);
        const [petsJson, servicesJson] = await Promise.all([petsRes.json(), servicesRes.json()]);
        if (!petsRes.ok) throw new Error(petsJson.message || 'Failed to load pets');
        if (!servicesRes.ok) throw new Error(servicesJson.message || 'Failed to load services');
        setPets(petsJson);
        setServices(servicesJson);
      } catch (err) {
        setError(err.message);
      }
    };
    if (user?.userType === 'owner') load();
  }, [token, user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create appointment');
      setSuccess('Appointment created');
      setForm({ petId: '', serviceId: '', date: '', time: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (user?.userType !== 'owner') {
    return <div>Only owners can book appointments.</div>;
  }

  return (
    <div>
      <h4>Book Appointment</h4>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
        <select name="petId" value={form.petId} onChange={handleChange} required>
          <option value="">Select Pet</option>
          {pets.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name} ({p.type})
            </option>
          ))}
        </select>
        <select name="serviceId" value={form.serviceId} onChange={handleChange} required>
          <option value="">Select Service</option>
          {services.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name} - ${s.price} / {s.duration}m
            </option>
          ))}
        </select>
        <input type="date" name="date" value={form.date} onChange={handleChange} required />
        <input type="time" name="time" value={form.time} onChange={handleChange} required />
        <button type="submit" disabled={loading}>
          {loading ? 'Booking...' : 'Book Appointment'}
        </button>
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {success && <div style={{ color: 'green' }}>{success}</div>}
      </form>
    </div>
  );
}


