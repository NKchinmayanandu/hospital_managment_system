# 🏥 Hospital Bed Management System

A modern, responsive, and user-friendly **Hospital Bed Management System** developed using **React.js, Vite, Supabase, and PostgreSQL**. The application provides a centralized platform for monitoring hospital bed availability, managing patient allocations, handling reservations, and tracking bed occupancy in real time.

Designed as a Minimum Viable Product (MVP), the system aims to simplify hospital bed administration, improve resource visibility, and support efficient bed utilization through an intuitive dashboard.

## ✨ Key Features

### 📊 1. Dashboard & Analytics
- View the total number of hospital beds.
- Monitor available, occupied, and reserved beds.
- Track overall bed occupancy percentage.
- Access centralized bed statistics for efficient monitoring.

### 🛏️ 2. Bed Management
- View all registered hospital beds in an organized interface.
- Monitor individual bed information, including bed number, ward, patient name, and current status.
- Identify bed availability through intuitive, color-coded status indicators.

| Status | Description |
|---|---|
| 🟢 Available | Bed is ready for patient allocation. |
| 🔴 Occupied | Bed is currently assigned to a patient. |
| 🔵 Reserved | Bed is reserved for an upcoming patient admission. |

### 🔍 3. Search & Filtering
- Search beds using their unique bed numbers.
- Find beds using patient names.
- Filter beds according to hospital wards.
- Filter records by availability status.
- Quickly identify suitable beds based on current requirements.

### ⚙️ 4. Bed Operations

The system supports the following bed management operations:

- **Add Bed:** Register new beds under General Ward, ICU, Emergency, and Pediatrics.
- **Allocate Bed:** Assign patients to available beds and automatically update their status to `occupied`.
- **Reserve Bed:** Reserve available beds, optionally associating them with a patient name.
- **Release Bed:** Remove patient allocation details and restore the bed status to `available`.
- **Delete Bed:** Remove beds that are not occupied. Occupied beds are protected from deletion.
- **Duplicate Prevention:** Prevent the registration of multiple beds with the same bed number.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Component-based
