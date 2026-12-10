import { useState } from 'react';
import { X } from 'lucide-react';

const WARDS = ['General Ward', 'ICU', 'Emergency', 'Pediatrics'];

export default function BedModal({
  mode,
  availableBeds,
  initialBed,
  submitting,
  serverError,
  onClose,
  onSubmit,
}) {
  const [bedNumber, setBedNumber] = useState('');
  const [ward, setWard] = useState(WARDS[0]);
  const [selectedBedId, setSelectedBedId] = useState(
    initialBed?.id || availableBeds[0]?.id || ''
  );
  const [patientName, setPatientName] = useState('');
  const [validationError, setValidationError] = useState('');

  const titles = {
    add: 'Add New Bed',
    allocate: 'Allocate Bed to Patient',
    reserve: 'Reserve Available Bed',
  };

  const submitLabels = {
    add: 'Add Bed',
    allocate: 'Allocate Bed',
    reserve: 'Reserve Bed',
  };

  function handleFormSubmit(e) {
    e.preventDefault();
    setValidationError('');

    if (mode === 'add') {
      const trimmedBedNumber = bedNumber.trim().toUpperCase();
      if (!trimmedBedNumber) {
        setValidationError('Please enter a bed number.');
        return;
      }
      onSubmit({ bedNumber: trimmedBedNumber, ward });
      return;
    }

    if (!selectedBedId) {
      setValidationError('No available bed selected.');
      return;
    }

    const trimmedPatient = patientName.trim();
    if (mode === 'allocate' && !trimmedPatient) {
      setValidationError('Please enter the patient name to allocate this bed.');
      return;
    }

    onSubmit({
      bedId: selectedBedId,
      patientName: trimmedPatient || null,
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bed-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 id="bed-modal-title" className="modal-title">
            {titles[mode]}
          </h3>
          <button
            type="button"
            className="modal-close"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleFormSubmit}>
          <div className="modal-body">
            {(validationError || serverError) && (
              <div className="form-error">{validationError || serverError}</div>
            )}

            {mode === 'add' ? (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="bed-number-input">
                    Bed Number
                  </label>
                  <input
                    id="bed-number-input"
                    type="text"
                    className="input"
                    placeholder="e.g. GW-106"
                    value={bedNumber}
                    onChange={(e) => setBedNumber(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="ward-select">
                    Ward
                  </label>
                  <select
                    id="ward-select"
                    className="select"
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                  >
                    {WARDS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="available-bed-select">
                    Available Bed
                  </label>
                  {availableBeds.length === 0 ? (
                    <div className="form-error">
                      There are currently no available beds. Release a bed first.
                    </div>
                  ) : (
                    <select
                      id="available-bed-select"
                      className="select"
                      value={selectedBedId}
                      onChange={(e) => setSelectedBedId(e.target.value)}
                    >
                      {availableBeds.map((bed) => (
                        <option key={bed.id} value={bed.id}>
                          {bed.bed_number} — {bed.ward}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="patient-name-input">
                    Patient Name{' '}
                    {mode === 'reserve' ? '(Optional)' : '(Required)'}
                  </label>
                  <input
                    id="patient-name-input"
                    type="text"
                    className="input"
                    placeholder={
                      mode === 'reserve'
                        ? 'Enter patient name (optional)'
                        : 'Enter patient full name'
                    }
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    autoFocus
                  />
                </div>
              </>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-outline"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                submitting || (mode !== 'add' && availableBeds.length === 0)
              }
            >
              {submitting ? 'Saving...' : submitLabels[mode]}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
