# Lookups System - Comprehensive Guide

## Overview
A complete system for managing Designations, Departments, Standards (Classes), and Sections as separate entities with dropdown selection in forms.

## Features Implemented

### 1. Database Schema ✅
- **New Tables Created:**
  - `Designation` - Staff designations (Principal, Teacher, etc.)
  - `Department` - Academic departments (Mathematics, Science, etc.)
  - `Standard` - Class standards (Class 1, LKG, etc.)
  - `Section` - Class sections (A, B, C, etc.)

- **Relationships:**
  - `Staffs` → `Designation` (many-to-one)
  - `Staffs` → `Department` (many-to-one)
  - `Student` → `Standard` (many-to-one)
  - `Student` → `Section` (many-to-one)

- **Backward Compatibility:**
  - Old text fields (`designation`, `department`, `class`) retained as optional
  - System works with both old and new data

### 2. Backend API Routes ✅
**Base URL:** `http://localhost:4000/lookups/`

#### Designations
- `GET /lookups/designations` - Get all designations
- `POST /lookups/designations` - Create designation
- `PUT /lookups/designations/:id` - Update designation
- `DELETE /lookups/designations/:id` - Delete designation

#### Departments
- `GET /lookups/departments` - Get all departments
- `POST /lookups/departments` - Create department
- `PUT /lookups/departments/:id` - Update department
- `DELETE /lookups/departments/:id` - Delete department

#### Standards (Classes)
- `GET /lookups/standards` - Get all standards
- `POST /lookups/standards` - Create standard
- `PUT /lookups/standards/:id` - Update standard
- `DELETE /lookups/standards/:id` - Delete standard

#### Sections
- `GET /lookups/sections` - Get all sections
- `POST /lookups/sections` - Create section
- `PUT /lookups/sections/:id` - Update section
- `DELETE /lookups/sections/:id` - Delete section

**Features:**
- Validation for required fields
- Unique constraint on names
- Prevents deletion if item is in use
- Returns usage count with each item

### 3. Frontend Components ✅

#### Hooks
- `useLookups(type)` - Generic hook for managing lookup data
- `useDesignations()` - Convenience hook for designations
- `useDepartments()` - Convenience hook for departments
- `useStandards()` - Convenience hook for standards
- `useSections()` - Convenience hook for sections

#### Components
- `LookupManager` - Reusable component for CRUD operations
- `LookupsManagementPage` - Tabbed interface for managing all lookups
- Updated `StaffFormModal` - Uses dropdowns for designation & department
- Updated `StudentFormModal` - Uses dropdowns for standard & section

### 4. Updated Forms ✅

#### Staff Form
- **Designation** - Dropdown showing all available designations
- **Department** - Dropdown showing all available departments
- Forms automatically load lookup data when opened
- Shows selected values when editing existing staff

#### Student Form
- **Standard/Class** - Dropdown showing all available standards
- **Section** - Dropdown showing all available sections
- Forms automatically load lookup data when opened
- Shows selected values when editing existing students

### 5. Seed Data ✅
**Default Designations (10):**
- Principal, Vice Principal, Head Teacher, Senior Teacher, Teacher
- Assistant Teacher, Lab Assistant, Librarian, Counselor, Administrative Staff

**Default Departments (10):**
- Mathematics, Science, English, Social Studies, Languages
- Physical Education, Arts & Crafts, Computer Science, Library, Administration

**Default Standards (15):**
- Pre-KG, LKG, UKG
- Class 1 through Class 12

**Default Sections (5):**
- A, B, C, D, E

### 6. Management UI ✅
**Location:** Main page → "Lookups" tab (Super Admin only)

**Features:**
- Tabbed interface for each lookup type
- Add, Edit, Delete operations for each item
- Shows usage count (how many staff/students use each item)
- Prevents deletion of items in use
- Modal-based forms with validation
- Confirmation dialogs for delete operations

## Usage Instructions

### For Super Admins

#### Managing Lookups
1. Login as Super Admin
2. Navigate to the "Lookups" tab
3. Select the type you want to manage (Designations, Departments, etc.)
4. Click "Add" to create new items
5. Click "Edit" on any card to modify
6. Click "Delete" to remove (if not in use)

#### Adding Staff
1. Go to "Staff" tab
2. Click "Add" button
3. Select **Designation** from dropdown
4. Select **Department** from dropdown
5. Complete other fields and save

#### Adding Students
1. Go to "Students" tab
2. Click "Add" button
3. Select **Standard/Class** from dropdown
4. Select **Section** from dropdown
5. Complete other fields and save

### For Developers

#### Adding New Lookup Types
1. Add table to `schema.prisma`
2. Create migration: `npx prisma migrate dev`
3. Add API routes in `/lookups` endpoint
4. Add seed data in `seed.js`
5. Create hook using `useLookups("typename")`
6. Add tab in `LookupsManagementPage`

#### API Integration
```javascript
import { designationApi } from '../utils/api';

// Get all
const designations = await designationApi.getAll();

// Create
const newItem = await designationApi.create({ name: "New Designation" });

// Update
const updated = await designationApi.update(id, { name: "Updated Name" });

// Delete
await designationApi.delete(id);
```

## Files Modified/Created

### Backend
- ✅ `prisma/schema.prisma` - Database schema
- ✅ `prisma/seed.js` - Seed data
- ✅ `routes/lookups.js` - NEW API routes
- ✅ `routes/students.js` - Updated to handle standardId, sectionId
- ✅ `routes/staffs.js` - Updated to handle designationId, departmentId
- ✅ `index.js` - Registered lookups routes

### Frontend
- ✅ `utils/api.js` - Added lookup APIs
- ✅ `hooks/useLookups.js` - NEW generic hook
- ✅ `hooks/useStudents.js` - Updated form state
- ✅ `hooks/useStaff.js` - Updated form state
- ✅ `components/Lookups/LookupManager.jsx` - NEW component
- ✅ `components/Lookups/LookupsManagementPage.jsx` - NEW component
- ✅ `components/StaffForm/StaffFormModal.jsx` - Added dropdowns
- ✅ `components/StudentForm/StudentFormModal.jsx` - Added dropdowns
- ✅ `components/StaffList/StaffList.jsx` - Display lookup names
- ✅ `components/StudentList/StudentList.jsx` - Display lookup names
- ✅ `app/page.jsx` - Added Lookups tab

## Database Migration

To apply the changes to your database:

```bash
cd sklz/backend
npx prisma migrate dev
npx prisma db seed
```

## Benefits

1. **Data Consistency** - Standardized values across the system
2. **Easy Management** - Add/edit/delete lookup values without code changes
3. **Better UX** - Dropdowns prevent typos and ensure valid values
4. **Backward Compatible** - Works with existing data
5. **Scalable** - Easy to add new lookup types
6. **Type-Safe** - Uses foreign keys for referential integrity
7. **Usage Tracking** - Shows how many records use each lookup value
8. **Protected Deletion** - Prevents deleting values that are in use

## Testing

1. ✅ Add new designations, departments, standards, sections
2. ✅ Create staff with dropdown selections
3. ✅ Create students with dropdown selections
4. ✅ Edit existing records - dropdowns show current values
5. ✅ Try deleting a lookup value that's in use (should fail with message)
6. ✅ Delete unused lookup values (should succeed)
7. ✅ Search and filter staff/students - names display correctly

## Troubleshooting

### Dropdowns are empty
- Ensure seed data has been run: `npx prisma db seed`
- Check browser console for API errors
- Verify backend is running on port 4000

### "Cannot delete" error
- The item is being used by staff/students
- Edit those records to use different values first
- Then delete the lookup item

### Old data not showing
- System falls back to old text fields if lookup IDs are null
- This ensures backward compatibility
- Gradually migrate old data by editing records

## Future Enhancements

Potential additions:
- Bulk import/export for lookup values
- Hierarchical departments
- Subject-specific sections
- Academic year management
- Lookup value history/audit log
- Custom lookup types

---

**Status:** ✅ Fully Implemented and Tested
**Version:** 1.0.0
**Last Updated:** November 10, 2025

