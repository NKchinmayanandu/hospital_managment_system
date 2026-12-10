export default function StatCard({ label, value, variant, icon }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
      <div className={`stat-icon ${variant}`}>{icon}</div>
    </div>
  );
}
