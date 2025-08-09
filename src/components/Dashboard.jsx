import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/AuthContext.jsx';
import AddPetForm from './AddPetForm.jsx';
import BookAppointmentForm from './BookAppointmentForm.jsx';

export default function Dashboard() {
  const { token, user } = useAuth();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPets = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/pets', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch pets');
      setPets(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.userType === 'owner') {
      fetchPets();
    } else {
      setLoading(false);
    }
  }, []);

  return (
    <div>
      <h3>Dashboard</h3>
      <div style={{ marginBottom: 16 }}>Logged in as: {user?.username} ({user?.userType})</div>

      {user?.userType !== 'owner' ? (
        <div>Only owners can manage pets.</div>
      ) : (
        <>
          <h4>Add a new pet</h4>
          <AddPetForm onCreated={(pet) => setPets((prev) => [pet, ...prev])} />

          <h4 style={{ marginTop: 24 }}>My Pets</h4>
          {loading && <div>Loading...</div>}
          {error && <div style={{ color: 'red' }}>{error}</div>}
          {!loading && !error && (
            <ul>
              {pets.map((p) => (
                <li key={p._id}>
                  {p.name} - {p.type}
                  {p.breed ? ` (${p.breed})` : ''}
                </li>
              ))}
            </ul>
          )}

          <div style={{ marginTop: 24 }}>
            <BookAppointmentForm />
          </div>
        </>
      )}
    </div>
  );
}


