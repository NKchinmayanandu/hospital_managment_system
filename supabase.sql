-- 1. Create the beds table
CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bed_number VARCHAR(20) UNIQUE NOT NULL,
    ward VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'available',
    patient_name VARCHAR(100),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Insert 15 sample records across General Ward, ICU, Emergency, and Pediatrics
INSERT INTO beds (bed_number, ward, status, patient_name) VALUES
    ('GW-101', 'General Ward', 'occupied', 'Aarav Sharma'),
    ('GW-102', 'General Ward', 'occupied', 'Priya Patel'),
    ('GW-103', 'General Ward', 'available', NULL),
    ('GW-104', 'General Ward', 'available', NULL),
    ('GW-105', 'General Ward', 'occupied', 'Suresh Iyer'),
    ('ICU-201', 'ICU', 'occupied', 'Rohan Verma'),
    ('ICU-202', 'ICU', 'occupied', 'Meera Nair'),
    ('ICU-203', 'ICU', 'reserved', 'Kavita Rao'),
    ('ICU-204', 'ICU', 'available', NULL),
    ('ER-301', 'Emergency', 'occupied', 'Vikram Singh'),
    ('ER-302', 'Emergency', 'reserved', NULL),
    ('ER-303', 'Emergency', 'available', NULL),
    ('PED-401', 'Pediatrics', 'occupied', 'Ananya Gupta'),
    ('PED-402', 'Pediatrics', 'reserved', 'Kabir Joshi'),
    ('PED-403', 'Pediatrics', 'available', NULL);
