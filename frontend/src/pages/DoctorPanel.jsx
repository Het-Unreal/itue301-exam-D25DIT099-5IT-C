import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

const STATUS_COLORS = {
  booked: { backgroundColor: '#dbeafe', color: '#1d4ed8' },
  'checked-in': { backgroundColor: '#ccfbf1', color: '#0f766e' },
  'in-consultation': { backgroundColor: '#ffedd5', color: '#c2410c' },
  completed: { backgroundColor: '#dcfce7', color: '#15803d' },
  cancelled: { backgroundColor: '#f3f4f6', color: '#4b5563' },
};

function formatDateDDMMYYYY(dateInput) {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return String(dateInput);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadDoctorData() {
      setLoading(true);
      setError('');
      try {
        const [apptRes, docRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/appointments`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/doctors`),
        ]);

        if (apptRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!apptRes.ok || !docRes.ok) {
          throw new Error('Failed to load doctor dashboard data');
        }

        const apptData = await apptRes.json();
        const docData = await docRes.json();

        if (!ignore) {
          setAppointments(apptData.appointments || []);
          setDoctors(docData.doctors || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load doctor panel data.');
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadDoctorData();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleAdvanceStatus = async (apptId, nextStatus) => {
    try {
      const res = await fetch(
        `${API_URL}/api/v1/appointments/${apptId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update status');
      }

      setAppointments((prev) =>
        prev.map((a) =>
          a._id === apptId ? { ...a, status: data.appointment.status } : a
        )
      );
    } catch (err) {
      alert(err.message || 'Could not update status');
    }
  };

  const handleToggleAvailability = async (doctorId) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/doctors/${doctorId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to toggle availability');
      }

      setDoctors((prev) =>
        prev.map((d) => (d._id === doctorId ? data.doctor : d))
      );
    } catch (err) {
      alert(err.message || 'Could not toggle availability');
    }
  };

  return (
    <div className="page-container">
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h1>Doctor Panel</h1>
        <p className="subtitle">
          Manage booked appointments (booked → checked-in → in-consultation →
          completed) and toggle doctor availability.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && <p className="loading-text">Loading doctor tools…</p>}

        {!loading && !error && (
          <>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>
              Appointments Queue ({appointments.length})
            </h2>
            {appointments.length === 0 ? (
              <p className="empty-text">No appointments booked yet.</p>
            ) : (
              <div className="appointments-grid">
                {appointments.map((appt) => {
                  const nextStatus = NEXT_STATUS[appt.status];
                  const pillStyle =
                    STATUS_COLORS[appt.status] || STATUS_COLORS.cancelled;

                  return (
                    <div key={appt._id} className="appointment-card">
                      <div className="card-header">
                        <span className="appointment-no">
                          #{appt.appointmentNo}
                        </span>
                        <div className="badge-group">
                          {appt.visitType === 'video' && (
                            <span className="video-tag">VIDEO</span>
                          )}
                          <span className="status-pill" style={pillStyle}>
                            {appt.status}
                          </span>
                        </div>
                      </div>

                      <div className="card-body">
                        <h3 className="doctor-name">
                          Patient: {appt.patientId?.name || 'Patient'}
                        </h3>
                        <p>
                          <strong>Doctor:</strong>{' '}
                          {appt.doctorId?.name || 'Doctor'}
                        </p>
                        <p>
                          <strong>Date:</strong> {formatDateDDMMYYYY(appt.date)}
                        </p>
                        <p>
                          <strong>Time Slot:</strong> {appt.timeSlot}
                        </p>
                        <p>
                          <strong>Fee:</strong> ₹{appt.fee}
                        </p>
                      </div>

                      {nextStatus && (
                        <div className="card-footer">
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ width: '100%', padding: '0.45rem 0.8rem', fontSize: '0.9rem' }}
                            onClick={() =>
                              handleAdvanceStatus(appt._id, nextStatus)
                            }
                          >
                            Move to {nextStatus}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {!loading && doctors.length > 0 && (
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginTop: 0 }}>
            Doctor Availability
          </h2>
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
                    style={{ width: '100%', padding: '0.45rem 0.8rem', fontSize: '0.9rem' }}
                    onClick={() => handleToggleAvailability(doc._id)}
                  >
                    {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
