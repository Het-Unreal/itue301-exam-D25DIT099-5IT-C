import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function AdminPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [consultationFee, setConsultationFee] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchDoctors() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/doctors`);
        if (!res.ok) throw new Error('Failed to load doctors');
        const data = await res.json();
        if (!ignore) {
          setDoctors(data.doctors || []);
        }
      } catch (err) {
        if (!ignore) setError(err.message || 'Unable to load doctors');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  const handleToggleAvailability = async (doctorId) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update availability');
      }

      setDoctors((prev) =>
        prev.map((d) => (d._id === doctorId ? data.doctor : d))
      );
    } catch (err) {
      alert(err.message || 'Could not toggle availability');
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/v1/doctors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          specialization,
          consultationFee: Number(consultationFee),
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to add doctor');
      }

      setDoctors((prev) => [...prev, data.doctor]);
      setName('');
      setSpecialization('');
      setConsultationFee('');
    } catch (err) {
      setError(err.message || 'Could not add doctor');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h1>Admin Panel — Doctor Management</h1>
        <p className="subtitle">
          Control doctor availability and add new doctors to the clinic.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {loading ? (
          <p className="loading-text">Loading doctors...</p>
        ) : (
          <div className="appointments-grid">
            {doctors.map((doc) => (
              <div key={doc._id} className="appointment-card">
                <div className="card-body">
                  <h3 className="doctor-name">{doc.name}</h3>
                  <p>
                    <strong>Specialization:</strong> {doc.specialization}
                  </p>
                  <p>
                    <strong>Fee:</strong> ₹{doc.consultationFee}
                  </p>
                  <p>
                    <strong>Status:</strong>{' '}
                    {doc.isAvailable ? 'Available' : 'Unavailable'}
                  </p>
                </div>
                <div className="card-footer">
                  <button
                    type="button"
                    className={doc.isAvailable ? 'btn-cancel' : 'btn-primary'}
                    style={{
                      width: '100%',
                      padding: '0.45rem 0.8rem',
                      fontSize: '0.9rem',
                    }}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card form-card">
        <h2 style={{ marginTop: 0, fontSize: '1.2rem', color: '#1c3d5e' }}>
          Add New Doctor
        </h2>
        <form onSubmit={handleAddDoctor} className="form-stack">
          <div className="form-group">
            <label htmlFor="docName">Doctor Name</label>
            <input
              id="docName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr. Vikram Mehta"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="docSpec">Specialization</label>
            <input
              id="docSpec"
              type="text"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              placeholder="Neurology"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="docFee">Consultation Fee (₹100–5000)</label>
            <input
              id="docFee"
              type="number"
              min="100"
              max="5000"
              value={consultationFee}
              onChange={(e) => setConsultationFee(e.target.value)}
              placeholder="500"
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Doctor'}
          </button>
        </form>
      </div>
    </div>
  );
}
