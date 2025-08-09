import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';

export default function AddPetForm({ onCreated }) {
  const { token } = useAuth();
  const [form, setForm] = useState({ name: '', type: '', breed: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/pets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add pet');
      setForm({ name: '', type: '', breed: '' });
      onCreated?.(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
      <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
      <input name="type" placeholder="Type (dog, cat, ...)" value={form.type} onChange={handleChange} required />
      <input name="breed" placeholder="Breed" value={form.breed} onChange={handleChange} />
      <button type="submit" disabled={loading}>
        {loading ? 'Adding...' : 'Add Pet'}
      </button>
      {error && <div style={{ color: 'red' }}>{error}</div>}
    </form>
  );
}


