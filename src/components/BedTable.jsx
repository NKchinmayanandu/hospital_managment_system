import { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { STATUS_FILTER_OPTIONS, WARD_FILTER_OPTIONS } from '../lib/constants';

export default function BedTable({
  beds,
  loading,
  searchQuery,
  onSearchChange,
  wardFilter,
  onWardFilterChange,
  statusFilter,
  onStatusFilterChange,
  onOpenAllocate,
  onOpenReserve,
  onReleaseBed,
  onDeleteBed,
  busyBedId,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  return (
    <section className="panel">
      <div className="panel-toolbar">
        <h2 className="panel-title">Bed Management ({beds.length})</h2>

        <div className="filters-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="input search-input"
              placeholder="Search bed number or patient..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="select"
            aria-label="Filter by ward"
            value={wardFilter}
            onChange={(e) => onWardFilterChange(e.target.value)}
          >
            {WARD_FILTER_OPTIONS.map((ward) => (
              <option key={ward} value={ward}>
                {ward === 'All' ? 'All Wards' : ward}
              </option>
            ))}
          </select>

          <select
            className="select"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
          >
            {STATUS_FILTER_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'All'
                  ? 'All Statuses'
                  : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <div className="empty-state">Loading beds from Supabase...</div>
        ) : beds.length === 0 ? (
          <div className="empty-state">
            No beds match your current search or filter criteria.
          </div>
        ) : (
          <table className="bed-table">
            <thead>
              <tr>
                <th>Bed Number</th>
                <th>Ward</th>
                <th>Patient Name</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {beds.map((bed) => {
                const isOccupied = bed.status === 'occupied';
                const isAvailable = bed.status === 'available';
                const isBusy = busyBedId === bed.id;

                return (
                  <tr key={bed.id}>
                    <td className="bed-number-cell">{bed.bed_number}</td>
                    <td>{bed.ward}</td>
                    <td>
                      {bed.patient_name ? (
                        bed.patient_name
                      ) : (
                        <span className="patient-empty">—</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge badge-${bed.status}`}>
                        <span className="badge-dot" />
                        {bed.status}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        {isAvailable ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-allocate"
                              disabled={isBusy}
                              onClick={() => onOpenAllocate(bed)}
                            >
                              <UserPlus size={14} />
                              Allocate
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-reserve"
                              disabled={isBusy}
                              onClick={() => onOpenReserve(bed)}
                            >
                              <CalendarClock size={14} />
                              Reserve
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-release"
                            disabled={isBusy}
                            onClick={() => onReleaseBed(bed)}
                          >
                            <CheckCircle2 size={14} />
                            {isBusy ? 'Updating...' : 'Release'}
                          </button>
                        )}

                        {confirmDeleteId === bed.id && !isOccupied ? (
                          <>
                            <button
                              type="button"
                              className="btn btn-sm btn-delete-confirm"
                              disabled={isBusy}
                              onClick={() => {
                                setConfirmDeleteId(null);
                                onDeleteBed(bed);
                              }}
                            >
                              {isBusy ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-sm btn-delete"
                            disabled={isOccupied || isBusy}
                            title={
                              isOccupied
                                ? 'Cannot delete an occupied bed'
                                : `Delete bed ${bed.bed_number}`
                            }
                            onClick={() => setConfirmDeleteId(bed.id)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
