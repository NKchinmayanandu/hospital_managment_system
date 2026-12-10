# Hospital Bed Management System (MVP)

A simple Hospital Bed Management System built with **React (Vite)** and **Supabase PostgreSQL**.

## Features

- **Dashboard Statistics**: Live Total, Available, Occupied, and Reserved bed counts plus overall bed occupancy percentage.
- **Bed Management Table**: View all beds with color-coded status badges (`Available` green, `Occupied` red, `Reserved` blue).
- **Search & Filters**: Search by bed number or patient name, and filter by ward or status.
- **Bed Operations**:
  - **Add Bed**: Create a new bed in General Ward, ICU, Emergency, or Pediatrics (handles duplicate bed numbers).
  - **Allocate Bed**: Assign a patient to an available bed and mark it as `occupied`.
  - **Reserve Bed**: Reserve an available bed with an optional patient name.
  - **Release Bed**: Clear patient name and mark bed `available` again.
  - **Delete Bed**: Delete non-occupied beds (`occupied` beds cannot be deleted).

## Project Structure

```text
src/
├── components/
│   ├── Sidebar.jsx
│   ├── StatCard.jsx
│   ├── BedTable.jsx
│   └── BedModal.jsx
├── lib/
│   ├── constants.js
│   └── supabase.js
├── App.jsx
├── main.jsx
└── index.css
```

## Validation & Business Rules

- **Bed Number**: Required, normalized to uppercase, maximum 20 characters, and unique across all beds.
- **Patient Name**: Required when allocating a bed, optional when reserving a bed, maximum 100 characters.
- **Status Transitions**: Only `available` beds can be allocated or reserved; `occupied` and `reserved` beds can be released back to `available`.
- **Delete Protection**: `occupied` beds cannot be deleted until released; deleting an `available` or `reserved` bed requires an inline confirmation click.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase Database

1. Create a project in [Supabase](https://supabase.com/).
2. Open the **SQL Editor** in your Supabase Dashboard.
3. Run the queries in [`supabase.sql`](./supabase.sql) to create the `beds` table and insert 15 sample records:

```sql
CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bed_number VARCHAR(20) UNIQUE NOT NULL,
    ward VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'available',
    patient_name VARCHAR(100),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

*(Note: If Row Level Security (RLS) is enabled on your `beds` table in Supabase, disable RLS on `beds` or add a permissive policy for this MVP so the frontend can read and update rows directly.)*

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or edit `.env`) and fill in your Supabase Project URL and **anon / publishable** key (found under **Project Settings → API**):

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> Never use the Supabase `service_role` key in frontend code.

### 4. Run & Verify the App

Start the development server:

```bash
npm run dev
```

Other available scripts:

```bash
npm run lint   # Check code with oxlint
npm run build  # Build production bundle in dist/
```

### Troubleshooting

- **Setup banner still visible**: Ensure `.env` has your real `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then restart `npm run dev`.
- **Empty table or permission errors**: Confirm [`supabase.sql`](./supabase.sql) ran without errors and that Row Level Security (RLS) on `beds` is disabled or has policies permitting `anon` reads/writes for this MVP.
