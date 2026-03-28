# Quick Start Guide - Inventory Management System

## 🚀 Immediate Access

1. **Launch the application** - The app is ready to use immediately!
2. **Login** with one of these demo accounts:
   - `admin@inventory.com` (Full access)
   - `manager@inventory.com` (Manage inventory & vendors)
   - `staff@inventory.com` (View & update)
   - Password: *any password works in demo mode*

## 📊 Main Features at a Glance

### Dashboard
- **Total inventory value**: $9,225
- **10 inventory items** with realistic data
- **3 low stock alerts** 
- **Recent activity** tracking
- View at: `/dashboard`

### Inventory Management
- **Add, Edit, Delete** inventory items
- **Search** by name, SKU, or category
- **Filter** by category or low stock status
- **Export to Excel**
- View at: `/inventory`

### Location Finder
- Search items by name, SKU, or location code
- See exact warehouse locations (e.g., `A-03-B-02`)
- Location format: `Warehouse-Rack-Shelf-Bin`
- View at: `/locations`

### Vendor Management
- Manage suppliers with contact information
- **5 pre-loaded vendors**
- Full CRUD operations
- View at: `/vendors`

### Purchase History
- Record new purchases
- Track vendor, item, quantity, price, date
- Export purchase data
- View at: `/purchases`

### Activity Logs
- Complete audit trail
- Filter by action type (Added, Removed, Updated, Quantity Changed)
- See who made changes and when
- View at: `/activity`

### AI Query
- Ask questions in **natural language**
- Examples:
  - "Which items are low in stock?"
  - "Where is the motor belt located?"
  - "Show items with quantity less than 10"
- View at: `/ai-query`

### Reports & Analytics
- **Visual charts**: Stock status, category distribution, vendor performance
- **Export comprehensive reports** to Excel
- View at: `/reports`

## 💾 Data Modes

### Current: Mock Data Mode ✓
- All features work immediately
- Changes persist during your session
- Safe for testing and demonstrations
- **No setup required!**

### Optional: Database Mode
To enable real database persistence:

1. Open: `/src/app/config/database.config.ts`
2. Update these settings:
```typescript
DB_ENABLED: true,
DB_URL: 'your_database_url',
DB_USERNAME: 'your_username',
DB_PASSWORD: 'your_password',
```
3. Restart the application

## 🎯 Common Tasks

### Adding a New Item
1. Go to **Inventory** page
2. Click **"Add Item"** button
3. Fill in: Name, SKU, Category, Unit, Quantities
4. Click **"Create"**

### Finding Item Location
1. Go to **Location Finder** page
2. Type item name in search bar
3. See all storage locations instantly

### Recording a Purchase
1. Go to **Purchases** page
2. Click **"Record Purchase"**
3. Select vendor and item
4. Enter quantity and price
5. Click **"Record Purchase"**

### Exporting Data
Look for **"Export"** buttons on these pages:
- Inventory
- Location Finder
- Vendors
- Purchases
- Activity Logs
- Reports (comprehensive report)

## 📱 Navigation

- **Left Sidebar**: Main navigation menu
- **Top Search**: Quick search across inventory
- **User Menu**: Profile and logout (top-right corner)
- **Collapse Sidebar**: Click menu icon at bottom of sidebar

## 🔐 User Roles & Permissions

| Feature | Admin | Manager | Staff |
|---------|-------|---------|-------|
| View inventory | ✓ | ✓ | ✓ |
| Update quantities | ✓ | ✓ | ✓ |
| Add/Edit/Delete items | ✓ | ✓ | - |
| Manage vendors | ✓ | ✓ | - |
| Record purchases | ✓ | ✓ | - |
| View reports | ✓ | ✓ | ✓ |
| Export data | ✓ | ✓ | Limited |
| System settings | ✓ | - | - |

## 📦 Sample Data Included

- **10 Inventory Items** (motor belts, bearings, oils, safety equipment, etc.)
- **10 Locations** across 2 warehouses (A and B)
- **5 Vendors** with complete contact information
- **6 Purchase records** with pricing
- **10 Activity log entries** showing various operations
- **3 Users** representing different roles

## 🛠️ Tech Stack

- React 18 + TypeScript
- React Router 7 (Data mode)
- Tailwind CSS v4
- Radix UI components
- Recharts for analytics
- XLSX for Excel export
- Lucide React icons

## 📄 Pages Overview

| Page | Route | Purpose |
|------|-------|---------|
| Login | `/login` | User authentication |
| Dashboard | `/dashboard` | Overview & stats |
| Inventory | `/inventory` | Manage items (CRUD) |
| Item Detail | `/inventory/:id` | View single item |
| Location Finder | `/locations` | Find item locations |
| Vendors | `/vendors` | Manage suppliers |
| Purchases | `/purchases` | Track orders |
| Activity Logs | `/activity` | Audit trail |
| AI Query | `/ai-query` | Natural language search |
| Reports | `/reports` | Analytics & charts |
| Settings | `/settings` | User & system config |

## 💡 Tips

1. **Low Stock Alerts**: Items highlighted in red need restocking
2. **Search Everywhere**: Most pages have search functionality
3. **Export Often**: Download Excel files for backup and reporting
4. **Check Activity Logs**: Track all changes for accountability
5. **Use AI Query**: Quick way to find specific information

## 🎨 Design Philosophy

This application follows modern enterprise SaaS design:
- Clean, minimal interface
- Professional typography
- Optimized for desktop use in office/warehouse environments
- Intuitive navigation
- Consistent component styling

## 📞 Need Help?

- See the complete guide: `INVENTORY_GUIDE.md`
- All features are documented with examples
- Mock data provides working examples of all functionality

---

**Ready to use!** Just login and start exploring. All features work out of the box with realistic sample data.
