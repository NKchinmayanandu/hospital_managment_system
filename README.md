# 🏥 Hospital Bed Management System (MVP)

A simple and user-friendly **Hospital Bed Management System** built using **React (Vite)** and **Supabase PostgreSQL**. This application helps hospitals efficiently manage bed availability, patient allocation, reservations, and bed status through a centralized dashboard.

## 🚀 Features

### 📊 Dashboard Statistics
- View total number of hospital beds.
- Track available, occupied, and reserved beds.
- Display overall bed occupancy percentage.
- View updated bed statistics.

### 🛏️ Bed Management
- Display all hospital beds in an organized table.
- Color-coded bed status indicators:
  - 🟢 **Available** – Bed is ready for allocation.
  - 🔴 **Occupied** – Bed is currently assigned to a patient.
  - 🔵 **Reserved** – Bed is reserved for a patient.
- View bed numbers, ward details, patient names, and statuses.

### 🔍 Search & Filters
- Search beds by bed number.
- Search by patient name.
- Filter beds by ward.
- Filter beds by availability status.

### ⚙️ Bed Operations

- **Add Bed:** Create new beds in General Ward, ICU, Emergency, or Pediatrics.
- **Allocate Bed:** Assign a patient to an available bed and automatically update its status to `occupied`.
- **Reserve Bed:** Reserve an available bed with an optional patient name.
- **Release Bed:** Clear the patient details and change the bed status to `available`.
- **Delete Bed:** Remove beds that are not occupied. Occupied beds cannot be deleted.
- **Duplicate Prevention:** Prevent duplicate bed numbers when adding new beds.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| Supabase | Backend and database services |
| PostgreSQL | Relational database |
| JavaScript | Application logic |
| CSS | Styling and responsive UI |
| npm | Package management |

## 📁 Project Structure

```text
hospital-bed-management/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── StatCard.jsx
│   │   ├── BedTable.jsx
│   │   └── BedModal.jsx
│   │
│   ├── lib/
│   │   └── supabase.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── supabase.sql
└── README.md
```

## ⚡ Getting Started

Follow these instructions to set up and run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/hospital-bed-management.git
```

Navigate to the project directory:

```bash
cd hospital-bed-management
```

### 2. Install Dependencies

Install all required dependencies using npm:

```bash
npm install
```

### 3. Set Up Supabase Database

1. Visit [Supabase](https://supabase.com/).
2. Create a new Supabase project.
3. Open the **SQL Editor** from your Supabase dashboard.
4. Open the `supabase.sql` file in this project.
5. Copy and execute the SQL queries.

Create the `beds` table using the following SQL:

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

The database setup also includes inserting 15 sample bed records for testing.

**Important:** For this MVP, configure Row Level Security (RLS) with appropriate policies that allow the frontend to perform the required database operations. Do not expose unrestricted database access in a production application.

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

Copy the contents of `.env.example` and add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

You can find these credentials under:

**Supabase Dashboard → Project Settings → API**

> ⚠
