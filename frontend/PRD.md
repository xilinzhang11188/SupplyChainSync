# PRODUCT REQUIREMENTS DOCUMENT

## EXECUTIVE SUMMARY

**Product Name:** SupplySync

**Product Vision:** SupplySync is a centralized supply chain management platform designed for medical device startups operating across multiple countries. It consolidates fragmented inventory tracking from disconnected Excel sheets into a single web-based system, providing real-time visibility into parts and finished products across manufacturing sites (China, Mexico, US), assembly facilities (Mexico), distribution centers (US), and alternative storage locations (founder's garage). The platform enables proactive inventory management by tracking stock levels, forecasting against sales targets, calculating financial risks of stockouts, and facilitating collaborative data entry from global team members.

**Core Purpose:** Eliminates the chaos of managing multi-location inventory through disconnected spreadsheets by providing a unified view of parts and products across the entire supply chain. Prevents costly stockouts, expedited shipping fees, and lost business opportunities by making inventory levels, delays, and financial risks visible to all stakeholders in real-time.

**Target Users:** Operations managers, supply chain coordinators, warehouse staff, and founders of small-to-medium medical device companies with distributed manufacturing and assembly operations across multiple countries.

**Key MVP Features:**
- Multi-Location Inventory Tracking - User-Generated Content (parts and products across all facilities)
- Manual Sales Forecasting - User-Generated Content (target projections vs. current stock)
- Cost of Delay Calculator - System Data (financial risk analysis)
- Bulk Excel Import/Export - System/Configuration (bridge from existing workflows)
- User Authentication & Multi-User Access - System/Configuration (global team collaboration)

**Platform:** Web application (responsive, accessible via browser on desktop, tablet, and mobile devices)

**Complexity Assessment:** Moderate
- State Management: Backend database with real-time sync across locations
- External Integrations: None for MVP (future: ERP systems, shipping APIs)
- Business Logic: Moderate - inventory calculations, multi-location tracking, cost analysis formulas

**MVP Success Criteria:**
- Users can track inventory levels for parts and products across all locations
- Users can manually enter sales forecasts and see stock adequacy warnings
- Users can calculate cost of delay for out-of-stock scenarios
- Users can bulk upload inventory data via Excel and export current state
- Global team members can access and update inventory in real-time

---

## 1. USERS & PERSONAS

**Primary Persona:**
- **Name:** Maria the Operations Manager
- **Context:** Manages supply chain for a medical device startup with manufacturing in China, assembly in Mexico, and distribution in the US. Currently juggles 5+ Excel files from different team members across time zones, struggling to get a unified view of inventory status. Frequently discovers stockouts too late, resulting in rushed air-freight shipments and angry calls from Henry Schein.
- **Goals:** Know exactly how many units of each part and product exist at each location at any moment; predict when stockouts will occur based on sales targets; calculate the financial impact of delays to justify expedited shipping decisions; consolidate team inputs without endless email chains and version conflicts.
- **Pain Points:** No single source of truth for inventory; manual reconciliation of Excel files takes hours; discovers stockouts only when customers complain; can't quantify the cost of delays to make informed shipping decisions; team members in different countries use different formats and update schedules.

**Secondary Persona:**
- **Name:** Carlos the Warehouse Coordinator (Mexico Assembly Facility)
- **Context:** Receives parts from China and US, assembles finished devices, ships to US distribution center. Currently updates a local Excel file weekly and emails it to Maria. Needs a simple way to log incoming parts, record assemblies, and report outgoing shipments without learning complex software.
- **Goals:** Quickly update inventory counts when shipments arrive or leave; see what parts are running low to request replenishment; Avoid assembly delays due to missing components.
- **Pain Points:** Excel file gets out of sync with reality; no visibility into what's coming from suppliers; manual data entry is tedious and error-prone.

---

## 2. FUNCTIONAL REQUIREMENTS

### 2.1 Core MVP Features (Priority 0)

**FR-001: Multi-Location Inventory Tracking**
- **Description:** Track quantities of parts and finished products across all locations (China factory, Mexico assembly, US distribution center, private storage, in-transit)
- **Entity Type:** User-Generated Content
- **Operations:** Create items, View current stock, Edit quantities, Delete/Archive items, List/Search/Filter by location/type, Export inventory reports
- **Key Rules:** Each item has a location, type (part/product), current quantity, reorder threshold; quantity changes logged with timestamp and user
- **Acceptance:** Users can see real-time inventory levels for all items across all locations and update quantities as shipments arrive/depart

**FR-002: Manual Sales Forecasting**
- **Description:** Enter monthly/quarterly sales targets for products and compare against current inventory to identify potential stockouts
- **Entity Type:** User-Generated Content
- **Operations:** Create forecasts, View forecast vs. actual stock, Edit projections, Delete old forecasts, List all active forecasts, Generate stock adequacy reports
- **Key Rules:** Forecasts include product, time period, target units; system calculates "days of stock remaining" based on daily burn rate; alerts when stock falls below forecast needs
- **Acceptance:** Users can enter sales targets and immediately see warnings if current inventory is insufficient to meet projections

**FR-003: Cost of Delay Calculator**
- **Description:** Calculate financial impact of stockouts including lost revenue, expedited shipping costs, and customer relationship risks
- **Entity Type:** System Data
- **Operations:** View calculated costs, Input scenario parameters (units short, expedite costs, customer value), Export cost reports
- **Key Rules:** Formula: Revenue at Risk = (Units Out of Stock × Sales Price); Expedite Penalty = (Air Freight Cost - Sea Freight Cost); CLV Risk = user-defined customer lifetime value; Total Cost of Delay = sum of all three
- **Acceptance:** Users can input stockout scenarios and see immediate financial impact calculations to justify expedited shipping decisions

**FR-004: Bulk Excel Import/Export**
- **Description:** Download standardized Excel templates, fill offline, upload to update inventory; export current inventory state to Excel for offline analysis
- **Entity Type:** System/Configuration
- **Operations:** Download blank templates, Upload filled templates (validates and imports data), Export current inventory, View import history and errors
- **Key Rules:** Template includes required columns (Item Name, Location, Quantity, Type); upload validates data format and flags errors before import; exports include all inventory fields and timestamps
- **Acceptance:** Users can download a template, fill it with inventory data, upload successfully, and see inventory updated in the system; users can export current state to Excel anytime

**FR-005: User Authentication & Multi-User Access**
- **Description:** Secure registration, login, role-based access for global team members to collaborate on inventory management
- **Entity Type:** System/Configuration
- **Operations:** Register account, Login/Logout, View profile, Edit profile, Reset password, Manage user roles (Admin/Editor/Viewer)
- **Key Rules:** Admins can create users and assign roles; Editors can modify inventory; Viewers can only see data; all changes logged with user attribution; sessions persist across browser sessions
- **Acceptance:** Team members can register, login, and access inventory data based on their role; admins can manage user permissions

---

## 3. USER WORKFLOWS

### 3.1 Primary Workflow: Identify and Resolve Potential Stockout

**Trigger:** Operations manager reviews weekly inventory status
**Outcome:** Manager identifies upcoming stockout, calculates cost of delay, and decides whether to expedite shipping

**Steps:**
1. User logs into SupplySync dashboard and sees inventory summary across all locations
2. System displays alerts for items below reorder threshold or insufficient to meet sales forecasts
3. User clicks on flagged product (e.g., "Device Model X - Mexico Assembly") to view details
4. System shows current stock (50 units), forecast demand (200 units next month), and projected stockout date (15 days)
5. User opens Cost of Delay Calculator, inputs scenario: 150 units short, $50 sales price, $2,000 expedite cost, $10,000 CLV risk
6. System calculates Total Cost of Delay: $19,500 (Revenue at Risk: $7,500 + Expedite: $2,000 + CLV Risk: $10,000)
7. User decides to expedite shipment from China, updates inventory notes with decision and expected arrival date

### 3.2 Key Supporting Workflows

**Add New Inventory Item:** User navigates to "Add Item" form → selects location and type (part/product) → enters name, quantity, reorder threshold → saves → item appears in inventory list

**Update Inventory Quantity:** User searches for item → clicks "Edit" → adjusts quantity (e.g., +500 units received from China) → adds note about shipment → saves → system logs change with timestamp and user

**Bulk Upload Inventory:** User downloads Excel template → fills rows with item data offline → uploads file → system validates format → displays preview with any errors → user confirms → inventory updated in bulk

**Create Sales Forecast:** User navigates to "Forecasts" → clicks "New Forecast" → selects product, time period, target units → saves → system calculates stock adequacy and displays warnings if insufficient

**Export Inventory Report:** User clicks "Export" button → selects filters (location, date range) → downloads Excel file with current inventory snapshot

---

## 4. BUSINESS RULES

### 4.1 Entity Lifecycle Rules

| Entity | Type | Who Creates | Who Edits | Who Deletes | Delete Action |
|--------|------|-------------|-----------|-------------|---------------|
| Inventory Item | User-Generated | Admin, Editor | Admin, Editor | Admin only | Soft delete (archive) |
| Sales Forecast | User-Generated | Admin, Editor | Owner, Admin | Owner, Admin | Soft delete (archive) |
| Cost Calculation | System Data | System (auto) | None | None | Not allowed |
| User Account | System/Config | Admin | Self (profile), Admin (role) | Admin only | Hard delete |
| Import/Export Log | System Data | System (auto) | None | None | Not allowed |

### 4.2 Data Validation Rules

| Entity | Required Fields | Key Constraints |
|--------|-----------------|-----------------|
| Inventory Item | name, location, type, quantity | Quantity ≥ 0, reorder threshold ≥ 0, name min 3 chars |
| Sales Forecast | product, period, target units | Target units > 0, period must be future date |
| Cost Calculation | units short, sales price | All values ≥ 0, sales price > 0 |
| User Account | email, password, role | Valid email format, password min 8 chars, role from enum |

### 4.3 Access & Process Rules
- **Role-Based Access:** Admins can manage users and all inventory; Editors can modify inventory but not users; Viewers can only read data and export reports
- **Audit Trail:** All inventory quantity changes logged with timestamp, user, previous value, new value, and optional note
- **Reorder Alerts:** System flags items when quantity falls below reorder threshold or insufficient for active forecasts
- **Import Validation:** Excel uploads must match template format; system rejects files with missing required columns or invalid data types
- **Forecast Expiration:** Forecasts older than 6 months automatically archived but remain viewable in history
- **Multi-Location Uniqueness:** Same item can exist in multiple locations as separate inventory records (e.g., "Screw Type A" in China and Mexico are tracked independently)

---

## 5. DATA REQUIREMENTS

### 5.1 Core Entities

**User**
- **Type:** System/Configuration | **Storage:** Backend database
- **Key Fields:** id, email, password (hashed), name, role (Admin/Editor/Viewer), createdAt, lastLogin
- **Relationships:** has many InventoryItems (created/modified), has many Forecasts (created)
- **Lifecycle:** Full CRUD by Admin; users can edit own profile; account deletion removes user but preserves audit logs

**InventoryItem**
- **Type:** User-Generated Content | **Storage:** Backend database
- **Key Fields:** id, name, location (enum: China/Mexico/US_DC/Private_Storage/InTransit), type (enum: Part/Product), quantity, reorderThreshold, unitCost, notes, createdBy, updatedBy, createdAt, updatedAt
- **Relationships:** belongs to User (creator), has many InventoryLogs (change history), referenced by Forecasts
- **Lifecycle:** Full CRUD + Archive + Export; soft delete preserves historical data; quantity changes create audit log entries

**SalesForecast**
- **Type:** User-Generated Content | **Storage:** Backend database
- **Key Fields:** id, productName, period (month/quarter), targetUnits, createdBy, createdAt, updatedAt, status (Active/Archived)
- **Relationships:** belongs to User (creator), references InventoryItem (product)
- **Lifecycle:** Full CRUD + Archive; forecasts older than 6 months auto-archived; system calculates stock adequacy on-demand

**InventoryLog**
- **Type:** System Data | **Storage:** Backend database
- **Key Fields:** id, inventoryItemId, userId, action (Create/Update/Delete), previousQuantity, newQuantity, note, timestamp
- **Relationships:** belongs to InventoryItem, belongs to User (who made change)
- **Lifecycle:** View + Export only; auto-created on inventory changes; immutable for audit compliance

**CostCalculation**
- **Type:** System Data | **Storage:** Backend database (optional - can be calculated on-demand)
- **Key Fields:** id, inventoryItemId, unitsShort, salesPrice, expediteCost, clvRisk, totalCostOfDelay, calculatedBy, calculatedAt
- **Relationships:** references InventoryItem, belongs to User (who ran calculation)
- **Lifecycle:** View + Export only; calculations saved for historical reference but not editable

**ImportExportLog**
- **Type:** System Data | **Storage:** Backend database
- **Key Fields:** id, userId, action (Import/Export), fileName, recordCount, status (Success/Failed), errors (JSON), timestamp
- **Relationships:** belongs to User (who performed action)
- **Lifecycle:** View + Export only; auto-created on bulk operations; immutable audit trail

### 5.2 Data Storage Strategy
- **Primary Storage:** Backend database (PostgreSQL or similar relational DB)
- **Capacity:** Designed for 10,000+ inventory items, 1,000+ forecasts, unlimited audit logs
- **Persistence:** All data persists indefinitely; soft deletes for user-generated content; hard deletes only for user accounts
- **Audit Fields:** All entities include createdAt, updatedAt, createdBy, updatedBy for full traceability
- **Real-Time Sync:** Changes immediately visible to all logged-in users across locations

---

## 6. INTEGRATION REQUIREMENTS

No external integrations required for MVP. Future versions may integrate with:
- ERP systems (SAP, Oracle) for automated inventory sync
- Shipping APIs (FedEx, DHL) for in-transit tracking
- E-commerce platforms (Amazon, Shopify) for sales data import

---

## 7. VIEWS & NAVIGATION

### 7.1 Primary Views

**Dashboard** (`/`) - Summary cards showing total inventory value, items below reorder threshold, active stockout alerts, recent inventory changes; quick action buttons for "Add Item" and "New Forecast"; chart showing inventory levels by location

**Inventory List** (`/inventory`) - Searchable/filterable table of all inventory items with columns: Name, Location, Type, Quantity, Reorder Threshold, Last Updated; filters for location, type, low stock; sort by any column; "Add Item" and "Bulk Upload" buttons; click row to view details

**Inventory Detail** (`/inventory/:id`) - Full item information including quantity history chart, audit log of changes, related forecasts; "Edit", "Delete", and "Calculate Cost of Delay" buttons; notes section for team communication

**Inventory Form** (`/inventory/new` or `/inventory/:id/edit`) - Form with fields for name, location, type, quantity, reorder threshold, unit cost, notes; validation messages; "Save" and "Cancel" buttons

**Forecasts List** (`/forecasts`) - Table of all sales forecasts with columns: Product, Period, Target Units, Current Stock, Stock Adequacy (Green/Yellow/Red), Status; "New Forecast" button; click row to view details

**Forecast Detail** (`/forecasts/:id`) - Forecast information, stock adequacy calculation, gap analysis (units short), recommended action; "Edit" and "Archive" buttons

**Cost Calculator** (`/cost-calculator`) - Form to input scenario: select inventory item, units short, sales price, expedite cost, CLV risk; real-time calculation display showing Revenue at Risk, Expedite Penalty, CLV Risk, Total Cost of Delay; "Save Calculation" and "Export Report" buttons

**Bulk Import/Export** (`/bulk-operations`) - "Download Template" button for Excel; "Upload File" button with drag-drop area; import history table showing past uploads with status and error details; "Export Current Inventory" button with filter options

**User Management** (`/users`) - Admin-only view; table of all users with columns: Name, Email, Role, Last Login; "Add User" button; click row to edit role or delete user

**Settings** (`/settings`) - User profile (name, email, password change); notification preferences; data export (download all inventory and forecasts); account deletion

### 7.2 Navigation Structure

**Main Nav:** Dashboard | Inventory | Forecasts | Cost Calculator | Bulk Operations | Users (Admin only) | Settings
**Default Landing:** Dashboard (after login)
**Mobile:** Hamburger menu with collapsible navigation; responsive tables with horizontal scroll; touch-friendly buttons and forms

---

## 8. MVP SCOPE & CONSTRAINTS

### 8.1 MVP Success Definition

The MVP is successful when:
- ✅ Users can track inventory for parts and products across all 5 locations (China, Mexico, US DC, Private Storage, In-Transit)
- ✅ Users can manually enter sales forecasts and see immediate stock adequacy warnings
- ✅ Users can calculate cost of delay for stockout scenarios with accurate financial formulas
- ✅ Users can bulk upload inventory via Excel and export current state
- ✅ Global team members can login, access data based on roles, and see real-time updates
- ✅ All inventory changes are logged with full audit trail
- ✅ Responsive design works on desktop, tablet, and mobile browsers
- ✅ System handles 1,000+ inventory items without performance degradation

### 8.2 In Scope for MVP

Core features included:
- FR-001: Multi-Location Inventory Tracking (full CRUD + archive + export)
- FR-002: Manual Sales Forecasting (full CRUD + stock adequacy alerts)
- FR-003: Cost of Delay Calculator (view + export calculations)
- FR-004: Bulk Excel Import/Export (template download, upload validation, export)
- FR-005: User Authentication & Multi-User Access (registration, login, role-based permissions)

Supporting features:
- Dashboard with summary metrics and alerts
- Audit logging for all inventory changes
- Search, filter, and sort across all lists
- Reorder threshold alerts
- Mobile-responsive design

### 8.3 Technical Constraints

- **Data Storage:** Backend database (PostgreSQL or similar) with real-time sync
- **Concurrent Users:** Designed for 10-20 simultaneous users across global locations
- **Performance:** Page loads <2s on 3G connection; inventory list renders 1,000+ items with pagination
- **Browser Support:** Chrome, Firefox, Safari, Edge (last 2 versions)
- **Mobile:** Responsive design, iOS/Android browser support, touch-friendly interface
- **Offline:** Not supported in MVP; requires internet connection for all operations
- **File Upload:** Excel files up to 10MB; supports .xlsx and .csv formats

### 8.4 Known Limitations

**For MVP:**
- **No Automatic Assembly Tracking:** System does not auto-deduct parts when products are assembled; users manually adjust quantities for parts consumed and products created
- **No Real-Time Shipping Integration:** In-transit inventory updated manually; no API connections to FedEx/DHL for automatic tracking
- **No Automated Forecasting:** Sales projections entered manually; no AI/ML predictions based on historical data
- **No Multi-Currency Support:** All costs in USD; no automatic currency conversion for international suppliers
- **No Barcode Scanning:** Inventory updates via manual entry or Excel upload; no mobile barcode scanner integration
- **No Email Notifications:** Alerts visible only in-app; no automatic emails for low stock or stockout warnings

**Future Enhancements:**
- V2: Automated assembly tracking with bill of materials (BOM) to auto-deduct parts
- V2: Shipping API integrations for real-time in-transit visibility
- V3: AI-powered demand forecasting based on historical sales patterns
- V3: Multi-currency support with real-time exchange rates
- V3: Mobile app with barcode scanning for warehouse operations
- V3: Configurable email/SMS alerts for critical inventory events

---

## 9. ASSUMPTIONS & DECISIONS

### 9.1 Platform Decisions
- **Type:** Full-stack web application (frontend + backend + database)
- **Storage:** Backend database (PostgreSQL) for multi-user real-time sync and audit compliance
- **Auth:** Backend authentication with JWT tokens for secure session management across global team

### 9.2 Entity Lifecycle Decisions

**InventoryItem:** Full CRUD + Archive + Export
- **Reason:** User-generated content requiring complete control; soft delete preserves historical data for audit and cost analysis

**SalesForecast:** Full CRUD + Archive
- **Reason:** User-generated projections that need editing as business conditions change; archiving old forecasts maintains historical planning context

**InventoryLog:** View + Export only
- **Reason:** System-generated audit trail must be immutable for compliance and accountability; no edits or deletes allowed

**CostCalculation:** View + Export only
- **Reason:** System-calculated data based on user inputs; saved for historical reference but not editable (recalculate with new inputs instead)

**User:** Full CRUD by Admin, Self-Edit Profile
- **Reason:** Configuration entity requiring admin control for role management; users can update own profile but not permissions

### 9.3 Key Assumptions

1. **Assembly Process Simplification**
   - Reasoning: User clarified that tracking doesn't need screw-level detail; parts are already assembled components. Manual quantity adjustments for assembly are acceptable for MVP, avoiding complex BOM logic.

2. **Manual Forecasting Sufficiency**
   - Reasoning: User confirmed manual entry is acceptable for MVP; automated predictions deferred to future version. This reduces complexity and allows faster MVP delivery while still solving the core visibility problem.

3. **Excel as Primary Data Bridge**
   - Reasoning: User's team currently uses Excel; providing template download/upload eases transition from disconnected spreadsheets to centralized system. Dual entry method (bulk upload + manual form) accommodates both large updates and quick adjustments.

4. **Cost of Delay Formula Specificity**
   - Reasoning: User provided exact formula components (Revenue at Risk, Expedite Penalty, CLV Risk). This quantifies the "gut feeling" decisions into data-driven choices, justifying expedited shipping costs to stakeholders.

5. **Multi-Location as Separate Inventory Records**
   - Reasoning: Same part in different locations (e.g., "Screw Type A" in China vs. Mexico) tracked as separate items. This reflects physical reality of distributed inventory and avoids complex transfer tracking in MVP.

6. **No Real-Time Shipping Integration**
   - Reasoning: Shipping API integrations add complexity without solving the core problem (knowing what you have and when you'll run out). Manual "In-Transit" location updates are acceptable for MVP; automated tracking deferred to V2.

### 9.4 Clarification Q&A Summary

**Q:** Does the system need to track the actual conversion of raw parts into finished products (e.g., automatically deducting parts when a device is marked as assembled)?
**A:** "I don't think it needs to go down to the screw details, it's probably more like an assembled part already."
**Decision:** No automatic BOM-based part deduction in MVP. Users manually adjust quantities for parts consumed and products created during assembly. This simplifies the data model and avoids complex assembly workflow logic.

**Q:** For the "Forecasting" feature, do you want users to manually enter their sales targets/projections or automatically generate predictions based on historical sales data?
**A:** "For now, let's manually enter, the system prediction can leave for future version."
**Decision:** Manual forecast entry only in MVP. Users input target units for products by time period. System calculates stock adequacy (current inventory vs. forecast demand) but does not predict future sales. Automated forecasting deferred to V3.

**Q:** How do you envision data entering the system to replace the disconnected Excel sheets?
**A:** "I think two ways, one is for system to create a suggested excel format for user to download, fill, and upload back to system. But the system also offer a simple entry for just a few lines directly into the system."
**Decision:** Dual data entry approach: (1) Bulk Excel upload with downloadable template for large updates, (2) Manual web form for quick single-item additions/edits. This accommodates both warehouse staff doing weekly bulk updates and managers making quick adjustments.

**Q:** How would you like "cost of delay" and "risk" calculated?
**A:** "The 'Cost of Delay' Calculator should calculate: Revenue at Risk: (Units out of stock × Sales Price); Expedite Penalty: (Cost of air-freight vs. sea-freight); Customer Lifetime Value (CLV) Risk: The cost of Henry Schein dropping the product due to poor reliability."
**Decision:** Cost of Delay formula = Revenue at Risk + Expedite Penalty + CLV Risk. Users input scenario parameters (units short, sales price, expedite cost, CLV risk value). System calculates and displays breakdown of each component plus total. This quantifies the financial impact of stockouts to justify expedited shipping decisions to stakeholders.

---

**PRD Complete - Ready for Development**