# Inventory Management System - User Guide

## Overview

This is a complete **Inventory Management Web Application** designed for internal use by manufacturing companies to manage spare parts inventory in warehouses. The application provides a modern, enterprise-grade interface for tracking inventory, managing vendors, recording purchases, and analyzing data.

## Features

### 🎯 Core Functionality

- **Complete CRUD Operations** - Create, Read, Update, Delete for inventory items, vendors, and purchases
- **Location Management** - Track items across warehouse hierarchies (Warehouse → Rack → Shelf → Bin)
- **Low Stock Alerts** - Automatic detection and highlighting of items below minimum threshold
- **Activity Logging** - Complete audit trail of all inventory changes
- **AI Query Interface** - Natural language search for inventory data
- **Reports & Analytics** - Visual charts and exportable reports
- **Excel Export** - Export data to Excel from all major pages

### 👥 User Roles

The system supports three user roles with different permission levels:

1. **Admin** - Full access to all features and settings
2. **Manager** - Manage inventory, vendors, and purchases; view reports
3. **Staff** - Update inventory quantities and view data

### 📄 Pages

1. **Login/Signup** - User authentication
2. **Dashboard** - Overview with stats, recent inventory, and activity
3. **Inventory Management** - Full CRUD for inventory items with search and filters
4. **Inventory Detail** - Detailed view of individual items with location information
5. **Location Finder** - Search interface to find where items are stored
6. **Vendor Management** - Manage supplier information
7. **Purchase History** - Record and track all purchases
8. **Activity Logs** - View complete history of inventory changes
9. **AI Query** - Ask questions about inventory in natural language
10. **Reports** - Visual analytics with charts and graphs
11. **Settings** - User profile and system configuration

## Getting Started

### Demo Accounts

Use these credentials to log in:

- **Admin**: `admin@inventory.com`
- **Manager**: `manager@inventory.com`
- **Staff**: `staff@inventory.com`

**Password**: Any password works in demo mode

### Navigation

- Use the **left sidebar** to navigate between different sections
- Use the **top search bar** to quickly search across the application
- Click the **user avatar** in the top-right for account options

## Data Modes

### Mock Data Mode (Default)

By default, the application runs with **mock data**. All CRUD operations update the local application state, so the UI behaves like a real system without requiring a database.

**Benefits:**
- Instant setup - no configuration needed
- Safe testing environment
- All features work immediately

### Direct Database Mode

The application supports optional **direct database access**. When enabled, all operations are performed directly on your database.

**To Enable Database Mode:**

1. Open `/src/app/config/database.config.ts`
2. Set `DB_ENABLED` to `true`
3. Add your database credentials:
   ```typescript
   DB_URL: 'postgresql://localhost:5432/inventory_db'
   DB_USERNAME: 'your_username'
   DB_PASSWORD: 'your_password'
   ```
4. Restart the application
5. The system will now read and write data directly from the database

**Note:** When database mode is enabled, you'll need to ensure your database schema matches the application's data model.

## Features Guide

### Inventory Management

**Add New Item:**
1. Go to Inventory page
2. Click "Add Item" button
3. Fill in the form (Name, SKU, Category, Unit, Quantities, Description)
4. Click "Create"

**Edit Item:**
1. Find the item in the inventory list
2. Click the edit icon
3. Update the fields
4. Click "Update"

**Delete Item:**
1. Find the item in the inventory list
2. Click the delete icon
3. Confirm deletion

**Search & Filter:**
- Use the search bar to find items by name, SKU, or category
- Use category dropdown to filter by specific category
- Toggle "Low Stock Only" to see items below minimum quantity

**Export:**
- Click "Export" button to download inventory data as Excel file

### Location Finder

The Location Finder helps you quickly locate items in the warehouse.

**How to Use:**
1. Type the item name, SKU, or location code in the search bar
2. Results show all locations where the item is stored
3. Location format: `Warehouse-Rack-Shelf-Bin` (e.g., A-03-B-02)

**Location Hierarchy:**
- **Warehouse** - Top level (e.g., A, B)
- **Rack** - Storage rack number (e.g., 01, 02, 03)
- **Shelf** - Shelf identifier (e.g., A, B, C)
- **Bin** - Bin number (e.g., 01, 02)

### Vendor Management

**Add Vendor:**
1. Go to Vendors page
2. Click "Add Vendor"
3. Enter vendor name, phone, email, and address
4. Click "Create"

**Manage Vendors:**
- Edit vendor information using the edit icon
- Delete vendors that are no longer needed
- Search vendors by name, email, or phone

### Purchase Tracking

**Record a Purchase:**
1. Go to Purchases page
2. Click "Record Purchase"
3. Select vendor and item from dropdowns
4. Enter quantity, price, and purchase date
5. Click "Record Purchase"

**View Purchase History:**
- All purchases are listed with vendor, item, quantity, price, and date
- Search by vendor or item name
- Export to Excel for accounting purposes

### Activity Logs

The Activity Logs page shows a complete audit trail of all inventory changes:

- **Actions tracked:** Added, Removed, Updated, Quantity Changed
- **Information shown:** Item name, action type, quantity change, user, timestamp, description
- **Filtering:** Filter by action type or search by item/user/description
- **Export:** Download logs for auditing purposes

### AI Query

The AI Query interface allows you to ask questions about your inventory in natural language.

**Example Queries:**
- "Which items are low in stock?"
- "Where is the motor belt located?"
- "Show items with quantity less than 10"
- "Show all items in category Bearings"

**Features:**
- Natural language processing
- Read-only interface (cannot modify data)
- Results displayed in tables
- Support for inventory and location queries

### Reports & Analytics

The Reports page provides visual insights:

**Charts Available:**
1. **Stock Status Overview** - Pie chart showing In Stock vs Low Stock items
2. **Inventory by Category** - Distribution of items across categories
3. **Top Vendors** - Bar chart of vendors by purchase count
4. **Low Stock Deficit** - Items that need restocking

**Export:**
- Click "Export Report" to download a comprehensive Excel report
- Report includes inventory summary, low stock items, and vendor performance

## Technical Stack

- **Framework**: React 18 with TypeScript
- **Routing**: React Router 7 (Data mode)
- **Styling**: Tailwind CSS v4
- **UI Components**: Radix UI primitives
- **Icons**: Lucide React
- **Charts**: Recharts
- **Excel Export**: XLSX
- **State Management**: React Context + Local State

## File Structure

```
/src/app/
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components (buttons, cards, etc.)
│   ├── DataTable.tsx   # Reusable data table component
│   ├── DashboardCard.tsx
│   ├── Layout.tsx      # Main layout with sidebar
│   ├── PageHeader.tsx
│   └── SearchBar.tsx
├── context/            # React Context providers
│   └── AuthContext.tsx # Authentication context
├── data/               # Mock data
│   └── mockData.ts
├── pages/              # All application pages
│   ├── LoginPage.tsx
│   ├── SignupPage.tsx
│   ├── DashboardPage.tsx
│   ├── InventoryPage.tsx
│   ├── InventoryDetailPage.tsx
│   ├── LocationFinderPage.tsx
│   ├── VendorsPage.tsx
│   ├── PurchasesPage.tsx
│   ├── ActivityLogsPage.tsx
│   ├── AIQueryPage.tsx
│   ├── ReportsPage.tsx
│   └── SettingsPage.tsx
├── services/           # Data service layer
│   └── dataService.ts  # All CRUD operations
├── types/              # TypeScript type definitions
│   └── index.ts
├── config/             # Configuration files
│   └── database.config.ts
├── routes.tsx          # Route configuration
└── App.tsx             # Root component
```

## Service Layer

The application uses a service layer (`dataService.ts`) that abstracts data operations. This layer automatically decides whether to use mock data or database queries based on the configuration.

**Available Services:**
- `getInventory()` / `createInventory()` / `updateInventory()` / `deleteInventory()`
- `getVendors()` / `createVendor()` / `updateVendor()` / `deleteVendor()`
- `getPurchases()` / `createPurchase()`
- `getActivityLogs()` / `createActivityLog()`
- `getLocations()` / `getInventoryLocations()` / `getItemLocations()`
- `getDashboardStats()`
- `processAIQuery()`

## Best Practices

1. **Regular Backups** - Export data regularly using the export feature
2. **Accurate Inventory** - Update quantities promptly after usage
3. **Monitor Low Stock** - Check dashboard alerts regularly
4. **Complete Vendor Info** - Maintain accurate vendor contact information
5. **Document Changes** - Activity logs automatically track changes for auditing

## Support & Customization

This is a complete, production-ready application that can be customized to fit your specific needs:

- Add custom fields to inventory items
- Create additional reports and charts
- Implement custom business logic
- Integrate with external systems
- Add more user roles with custom permissions

