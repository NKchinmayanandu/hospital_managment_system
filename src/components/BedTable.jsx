import { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { STATUS_FILTER_OPTIONS, WARD_FILTER_OPTIONS } from '../lib/constants';

export default function BedTable({
  beds,
  totalBeds,
  loading,
  searchQuery,
  onSearchChange,
  wardFilter,
  onWardFilterChange,
  statusFilter,
  onStatusFilterChange,
  onResetFilters,
  onOpenAllocate,
  onOpenReserve,
  onReleaseBed,
  onDeleteBed,
  busyBedId,
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    wardFilter !== 'All' ||
    statusFilter !== 'All';

  return (
    <section className="panel">
      <div className="panel-toolbar">
        <h2 className="panel-title">
          Bed Management ({hasActiveFilters ? `${beds.length} of ${totalBeds}` : beds.length})
        </h2>

        <div className="filters-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="input search-input"
              placeholder="Search bed number or patient..."
              aria-label="Search by bed number or patient name"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => onSearchChange('')}
              >
                <X size={14} />
              </button>
            )}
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

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onResetFilters}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="table-wrapper">
        {loading && totalBeds === 0 ? (
          <div className="empty-state">Loading beds from Supabase...</div>
        ) : beds.length === 0 ? (
          <div className="empty-state">
            <p>
              {totalBeds === 0 && !hasActiveFilters
                ? 'No beds found in the database. Click "Add Bed" to create the first bed.'
                : 'No beds match your current search or filter criteria.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-outline btn-sm empty-state-btn"
                onClick={onResetFilters}
              >
                Clear filters
              </button>
            )}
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
