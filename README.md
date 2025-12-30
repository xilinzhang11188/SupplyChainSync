# SupplySync - Supply Chain Management Platform

A centralized supply chain management platform for medical device startups operating across multiple countries. Consolidates inventory tracking from disconnected Excel sheets into a unified web-based system.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ installed
- npm or yarn package manager

### Installation & Running

1. **Navigate to the project directory:**
   ```bash
   cd SCMSync/frontend
   ```

2. **Install dependencies** (already done):
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3001](http://localhost:3001)
   
   > **Note:** SCMSync runs on port 3001 to avoid conflicts with other projects (like Auditbot on port 3000)

## 📁 Project Structure

```
SCMSync/
├── frontend/              # Next.js frontend application
│   ├── app/              # Next.js 15 app directory
│   │   ├── page.tsx      # Dashboard home page
│   │   ├── inventory/    # Inventory management pages
│   │   ├── forecasts/    # Sales forecasting pages
│   │   ├── calculator/   # Cost of delay calculator
│   │   ├── bulk/         # Bulk import/export operations
│   │   ├── users/        # User management (admin)
│   │   └── settings/     # User settings
│   ├── components/       # React components
│   │   ├── ui/          # shadcn/ui components
│   │   ├── DashboardView.tsx
│   │   ├── InventoryList.tsx
│   │   ├── ForecastForm.tsx
│   │   └── ...
│   ├── context/         # React context providers
│   ├── lib/             # Utilities and types
│   └── public/          # Static assets
└── README.md            # This file
```

## 🎯 Key Features

### MVP Features (Priority 0)
- ✅ **Multi-Location Inventory Tracking** - Track parts and products across China, Mexico, US, and in-transit
- ✅ **Manual Sales Forecasting** - Enter sales targets and see stock adequacy warnings
- ✅ **Cost of Delay Calculator** - Calculate financial impact of stockouts
- ✅ **Bulk Excel Import/Export** - Upload/download inventory via Excel templates
- ✅ **User Authentication & Roles** - Multi-user access with Admin/Editor/Viewer roles

## 🛠️ Available Scripts

```bash
# Development server with Turbopack (default port 3000)
npm run dev

# Development server on port 3001 (recommended to avoid conflicts)
npm run dev:3001

# Production build
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## 📊 Tech Stack

- **Framework:** Next.js 15 with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **UI Components:** Radix UI + shadcn/ui
- **Forms:** React Hook Form + Zod validation
- **Charts:** Recharts
- **State Management:** React Context API

## 🔐 User Roles

- **Admin** - Full access: manage users, edit all inventory, configure settings
- **Editor** - Can modify inventory and forecasts, cannot manage users
- **Viewer** - Read-only access, can export reports

## 📝 Current Status

This is a **frontend-only MVP** with mock data. The application demonstrates:
- Complete UI/UX for all core features
- Responsive design (desktop, tablet, mobile)
- Role-based access control simulation
- Interactive dashboards and forms

### Next Steps for Full Implementation:
1. **Backend Development** - Build REST API with Node.js/Express or Python/FastAPI
2. **Database Setup** - PostgreSQL for multi-user real-time sync
3. **Authentication** - JWT-based auth system
4. **API Integration** - Connect frontend to backend endpoints

## 📖 Documentation

- **PRD:** See [`frontend/PRD.md`](frontend/PRD.md) for complete product requirements
- **AI Context:** See [`frontend/README_AI.md`](frontend/README_AI.md) for development notes

## 🎨 Design System

The application uses shadcn/ui components with Tailwind CSS for consistent styling:
- Color scheme: Professional blue/gray palette
- Typography: System fonts for optimal performance
- Responsive breakpoints: Mobile-first approach
- Accessibility: WCAG 2.1 AA compliant

## 🚧 Known Limitations (MVP)

- No automatic assembly tracking (manual quantity adjustments)
- No real-time shipping integration
- No automated forecasting (manual entry only)
- No multi-currency support (USD only)
- No barcode scanning
- No email notifications

## 📞 Support

For questions or issues, refer to the PRD document or contact the development team.

---

**Built with ❤️ for supply chain professionals**