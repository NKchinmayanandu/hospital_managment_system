import {
  Activity,
  BedDouble,
  Building2,
  LayoutDashboard,
} from 'lucide-react';

const WARDS = ['All', 'General Ward', 'ICU', 'Emergency', 'Pediatrics'];

export default function Sidebar({ selectedWard, onSelectWard }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Activity size={20} />
        </div>
        <div>
          <div className="brand-title">MedBed Admin</div>
          <div className="brand-subtitle">Hospital Bed Manager</div>
        </div>
      </div>

      <div>
        <div className="sidebar-section-label">Overview</div>
        <nav className="sidebar-nav">
          <button
            type="button"
            className={`nav-item ${selectedWard === 'All' ? 'active' : ''}`}
            onClick={() => onSelectWard('All')}
          >
            <LayoutDashboard size={17} />
            All Wards
          </button>
        </nav>
      </div>

      <div>
        <div className="sidebar-section-label">Wards</div>
        <nav className="sidebar-nav">
          {WARDS.filter((ward) => ward !== 'All').map((ward) => (
            <button
              key={ward}
              type="button"
              className={`nav-item ${selectedWard === ward ? 'active' : ''}`}
              onClick={() => onSelectWard(ward)}
            >
              {ward === 'ICU' ? <BedDouble size={17} /> : <Building2 size={17} />}
              {ward}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        Connected directly to Supabase PostgreSQL for live bed availability.
      </div>
    </aside>
  );
}
