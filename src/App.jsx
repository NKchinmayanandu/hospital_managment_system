import { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  CalendarClock,
  CheckCircle,
  Plus,
  RefreshCw,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import supabase from './lib/supabase';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import BedTable from './components/BedTable';
import BedModal from './components/BedModal';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const isSupabaseConfigured =
  Boolean(SUPABASE_URL && SUPABASE_KEY) &&
  !SUPABASE_URL.includes('your-project-id') &&
  !SUPABASE_KEY.includes('your-supabase-anon-key');

export default function App() {
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [submitting, setSubmitting] = useState(false);
  const [busyBedId, setBusyBedId] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [wardFilter, setWardFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalState, setModalState] = useState(null);
  const [modalError, setModalError] = useState('');
  const [notification, setNotification] = useState(null);

  function showNotification(type, message) {
    setNotification({ type, message });
  }

  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 4000);
    return () => clearTimeout(timer);
  }, [notification]);

  async function queryBeds() {
    return supabase
      .from('beds')
      .select('*')
      .order('bed_number', { ascending: true });
  }

  async function fetchBeds() {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await queryBeds();

    if (error) {
      showNotification('error', `Failed to load beds: ${error.message}`);
    } else {
      setBeds(data || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let active = true;
    queryBeds().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setNotification({
          type: 'error',
          message: `Failed to load beds: ${error.message}`,
        });
      } else {
        setBeds(data || []);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = beds.length;
    const available = beds.filter((b) => b.status === 'available').length;
    const occupied = beds.filter((b) => b.status === 'occupied').length;
    const reserved = beds.filter((b) => b.status === 'reserved').length;
    const occupancyRate =
      total > 0 ? ((occupied / total) * 100).toFixed(1) : '0.0';

    return { total, available, occupied, reserved, occupancyRate };
  }, [beds]);

  const wardCounts = useMemo(() => {
    const counts = {};
    for (const bed of beds) {
      counts[bed.ward] = (counts[bed.ward] || 0) + 1;
    }
    return counts;
  }, [beds]);

  const availableBeds = useMemo(
    () => beds.filter((b) => b.status === 'available'),
    [beds]
  );

  const filteredBeds = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return beds.filter((bed) => {
      const matchesWard = wardFilter === 'All' || bed.ward === wardFilter;
      const matchesStatus =
        statusFilter === 'All' || bed.status === statusFilter;
      const matchesQuery =
        !query ||
        bed.bed_number.toLowerCase().includes(query) ||
        (bed.patient_name && bed.patient_name.toLowerCase().includes(query));

      return matchesWard && matchesStatus && matchesQuery;
    });
  }, [beds, searchQuery, wardFilter, statusFilter]);

  async function handleModalSubmit(payload) {
    if (submitting) return;
    setModalError('');

    if (!isSupabaseConfigured) {
      const msg = 'Please configure your Supabase credentials in .env first.';
      setModalError(msg);
      showNotification('error', msg);
      return;
    }

    setSubmitting(true);

    if (modalState.mode === 'add') {
      const { error } = await supabase.from('beds').insert([
        {
          bed_number: payload.bedNumber,
          ward: payload.ward,
          status: 'available',
          patient_name: null,
        },
      ]);

      if (error) {
        const isDuplicate =
          error.code === '23505' ||
          error.message.toLowerCase().includes('duplicate');
        const msg = isDuplicate
          ? `Bed number "${payload.bedNumber}" already exists.`
          : `Could not add bed: ${error.message}`;
        setModalError(msg);
        showNotification('error', msg);
        setSubmitting(false);
        return;
      }

      showNotification('success', `Bed ${payload.bedNumber} added.`);
    } else if (modalState.mode === 'allocate') {
      const { data, error } = await supabase
        .from('beds')
        .update({
          status: 'occupied',
          patient_name: payload.patientName,
          updated_at: new Date().toISOString(),
        })
        .eq('id', payload.bedId)
        .eq('status', 'available')
        .select();

      if (error) {
        const msg = `Could not allocate bed: ${error.message}`;
        setModalError(msg);
        showNotification('error', msg);
        setSubmitting(false);
        return;
      }

      if (!data || data.length === 0) {
        const msg = 'Selected bed is no longer available.';
        setModalError(msg);
        showNotification('error', msg);
        setSubmitting(false);
        await fetchBeds();
        return;
      }

      showNotification(
        'success',
        `Bed allocated to ${payload.patientName}.`
      );
    } else if (modalState.mode === 'reserve') {
      const { data, error } = await supabase
        .from('beds')
        .update({
          status: 'reserved',
          patient_name: payload.patientName,
          updated_at: new Date().toISOString(),
        })
        .eq('id', payload.bedId)
        .eq('status', 'available')
        .select();

      if (error) {
        const msg = `Could not reserve bed: ${error.message}`;
        setModalError(msg);
        showNotification('error', msg);
        setSubmitting(false);
        return;
      }

      if (!data || data.length === 0) {
        const msg = 'Selected bed is no longer available.';
        setModalError(msg);
        showNotification('error', msg);
        setSubmitting(false);
        await fetchBeds();
        return;
      }

      showNotification('success', 'Bed reserved successfully.');
    }

    setSubmitting(false);
    setModalError('');
    setModalState(null);
    await fetchBeds();
  }

  async function handleReleaseBed(bed) {
    if (!isSupabaseConfigured || busyBedId) return;
    if (bed.status === 'available') {
      showNotification('error', `Bed ${bed.bed_number} is already available.`);
      return;
    }

    setBusyBedId(bed.id);
    const { data, error } = await supabase
      .from('beds')
      .update({
        status: 'available',
        patient_name: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', bed.id)
      .in('status', ['occupied', 'reserved'])
      .select();

    if (error) {
      showNotification('error', `Failed to release bed: ${error.message}`);
    } else if (!data || data.length === 0) {
      showNotification(
        'error',
        `Bed ${bed.bed_number} was already released or removed.`
      );
      await fetchBeds();
    } else {
      showNotification('success', `Bed ${bed.bed_number} is now available.`);
      await fetchBeds();
    }
    setBusyBedId(null);
  }

  async function handleDeleteBed(bed) {
    if (!isSupabaseConfigured || busyBedId) return;
    if (bed.status === 'occupied') {
      showNotification(
        'error',
        'Occupied beds cannot be deleted. Release the bed first.'
      );
      return;
    }

    setBusyBedId(bed.id);
    const { data, error } = await supabase
      .from('beds')
      .delete()
      .eq('id', bed.id)
      .neq('status', 'occupied')
      .select();

    if (error) {
      showNotification('error', `Failed to delete bed: ${error.message}`);
    } else if (!data || data.length === 0) {
      showNotification(
        'error',
        `Bed ${bed.bed_number} could not be deleted because it is occupied or already removed.`
      );
      await fetchBeds();
    } else {
      showNotification('success', `Bed ${bed.bed_number} deleted.`);
      await fetchBeds();
    }
    setBusyBedId(null);
  }

  const isInitialLoading = loading && beds.length === 0;
  const occupancyNumeric = Number(stats.occupancyRate);

  return (
    <div className="app-layout">
      <Sidebar
        selectedWard={wardFilter}
        onSelectWard={setWardFilter}
        totalBeds={beds.length}
        wardCounts={wardCounts}
        showCounts={!isInitialLoading}
      />

      <main className="main-content">
        <header className="page-header">
          <div>
            <h1 className="page-title">Hospital Bed Management</h1>
            <p className="page-subtitle">
              Real-time ward capacity, bed allocation, and patient tracking
            </p>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={fetchBeds}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              {loading ? 'Refreshing...' : 'Refresh'}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => {
                setModalError('');
                setModalState({ mode: 'reserve', bed: null });
              }}
              disabled={availableBeds.length === 0}
            >
              <CalendarClock size={16} />
              Reserve Bed
            </button>
            <button
              type="button"
              className="btn btn-teal"
              onClick={() => {
                setModalError('');
                setModalState({ mode: 'allocate', bed: null });
              }}
              disabled={availableBeds.length === 0}
            >
              <UserPlus size={16} />
              Allocate Bed
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setModalError('');
                setModalState({ mode: 'add', bed: null });
              }}
            >
              <Plus size={16} />
              Add Bed
            </button>
          </div>
        </header>

        {!isSupabaseConfigured && (
          <div className="setup-banner">
            <div>
              <strong>Supabase credentials required:</strong> Update{' '}
              <code>.env</code> with your <code>VITE_SUPABASE_URL</code> and{' '}
              <code>VITE_SUPABASE_ANON_KEY</code>, run <code>supabase.sql</code>{' '}
              in the Supabase SQL Editor, and restart the Vite dev server.
            </div>
          </div>
        )}

        {notification && (
          <div className={`toast toast-${notification.type}`} role="alert">
            <span>{notification.message}</span>
            <button
              type="button"
              className="toast-close"
              aria-label="Dismiss notification"
              onClick={() => setNotification(null)}
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className="stats-grid">
          <StatCard
            label="Total Beds"
            value={isInitialLoading ? '—' : stats.total}
            variant="total"
            icon={<BedDouble size={22} />}
          />
          <StatCard
            label="Available Beds"
            value={isInitialLoading ? '—' : stats.available}
            variant="available"
            icon={<CheckCircle size={22} />}
          />
          <StatCard
            label="Occupied Beds"
            value={isInitialLoading ? '—' : stats.occupied}
            variant="occupied"
            icon={<UserCheck size={22} />}
          />
          <StatCard
            label="Reserved Beds"
            value={isInitialLoading ? '—' : stats.reserved}
            variant="reserved"
            icon={<CalendarClock size={22} />}
          />
        </section>

        <section className="occupancy-card">
          <div className="occupancy-header">
            <span className="occupancy-title">
              Overall Bed Occupancy{' '}
              {!isInitialLoading && (
                <span className="occupancy-subtitle">
                  ({stats.occupied} of {stats.total} beds occupied)
                </span>
              )}
            </span>
            <span className="occupancy-percent">
              {isInitialLoading ? '—' : `${stats.occupancyRate}%`}
            </span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${occupancyNumeric >= 85 ? 'high' : ''}`}
              style={{ width: `${stats.occupancyRate}%` }}
            />
          </div>
        </section>

        <BedTable
          beds={filteredBeds}
          totalBeds={beds.length}
          loading={loading}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          wardFilter={wardFilter}
          onWardFilterChange={setWardFilter}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          onResetFilters={() => {
            setSearchQuery('');
            setWardFilter('All');
            setStatusFilter('All');
          }}
          onOpenAllocate={(bed) => {
            setModalError('');
            setModalState({ mode: 'allocate', bed });
          }}
          onOpenReserve={(bed) => {
            setModalError('');
            setModalState({ mode: 'reserve', bed });
          }}
          onReleaseBed={handleReleaseBed}
          onDeleteBed={handleDeleteBed}
          busyBedId={busyBedId}
        />

        {modalState && (
          <BedModal
            mode={modalState.mode}
            availableBeds={availableBeds}
            initialBed={modalState.bed}
            submitting={submitting}
            serverError={modalError}
            onClose={() => {
              setModalError('');
              setModalState(null);
            }}
            onSubmit={handleModalSubmit}
          />
        )}
      </main>
    </div>
  );
}
