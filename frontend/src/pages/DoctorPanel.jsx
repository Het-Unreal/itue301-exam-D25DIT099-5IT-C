export default function DoctorPanel() {
  return (
    <div className="page-container">
      <div className="card">
        <h1>Doctor Panel</h1>
        <p className="subtitle">
          Manage daily patient queue, update consultation statuses
          (booked → checked-in → in-consultation → completed), and toggle
          availability.
        </p>
        <div className="placeholder-box">
          <h3>Status Updates</h3>
          <p>
            Doctor status management controls and availability toggle will
            appear here.
          </p>
        </div>
      </div>
    </div>
  );
}

