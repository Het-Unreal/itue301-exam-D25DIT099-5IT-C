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

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const pillStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <div className="appointment-card">
      <div className="card-header">
        <span className="appointment-no">#{appointmentNo}</span>
        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-body">
        <h3 className="doctor-name">{doctorName}</h3>
        <p>
          <strong>Date:</strong> {formatDateDDMMYYYY(date)}
        </p>
        <p>
          <strong>Time Slot:</strong> {timeSlot}
        </p>
        <p>
          <strong>Visit Type:</strong> {visitType}
        </p>
        <p>
          <strong>Fee:</strong> ₹{fee}
        </p>
      </div>

      {status === 'booked' && (
        <div className="card-footer">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}

