# SmartHub Admin — Portfolio Project Plan

**Status:** PLANNING  
**Created:** 2026-04-19  
**Stack:** .NET 10 Web API + Angular 21 + PrimeNG 21

---

## Problem Statement

Build an impressive full-stack portfolio project that demonstrates real-world capabilities to potential clients/employers:
- Clean, production-quality .NET 9 REST API (Clean Architecture)
- Modern Angular 21 frontend with standalone components & signals
- Professional UI using PrimeNG (enterprise-grade components)
- Multiple CRUD domains with business logic
- Secure JWT authentication with role-based access

---

## Project Concept: "SmartHub Admin"

**Domain:** E-Commerce / Product & Inventory Management Dashboard  
A realistic admin panel that any SaaS company would need — product catalog management, order tracking, customer records, and analytics.

### Why This Domain?
- Relatable to any client (retail, SaaS, services)
- Naturally complex enough to show skill (relationships, filtering, status workflows)
- Visually rich (charts, data grids, status badges, KPIs)

---

## Features

### Dashboard (Home)
- KPI summary cards (Total Products, Orders Today, Revenue MTD, Active Customers)
- Sales trend line chart (PrimeNG Chart.js wrapper)
- Top products bar chart
- Recent orders table
- Order status breakdown donut chart

### Products Module (Full CRUD)
- DataTable with server-side pagination, sorting, multi-column filtering
- Create/Edit product dialog (name, SKU, category, price, stock, image URL, status)
- Bulk delete with confirmation
- Export to CSV
- Stock status badge (In Stock / Low Stock / Out of Stock)

### Categories Module (Full CRUD)
- Tree table for nested categories
- Inline edit
- Category product count

### Orders Module (Read + Status Update)
- Orders list with customer, status, total, date
- Order detail side panel
- Status update workflow (Pending → Processing → Shipped → Delivered)
- Date range filter

### Customers Module (Full CRUD)
- Customer list with search
- Customer detail with order history
- Create/Edit customer form

### User Management (Admin only)
- Users list with roles
- Role assignment (Admin / Manager / Viewer)
- Activate/Deactivate users

### Auth
- Login page (JWT)
- Protected routes by role
- Token refresh
- Profile dropdown with logout

---

## Technical Architecture

### Backend: .NET 9 Clean Architecture

```
SmartHub.sln
├── SmartHub.Domain/          # Entities, value objects, enums
├── SmartHub.Application/     # CQRS with MediatR, DTOs, validators
├── SmartHub.Infrastructure/  # EF Core + SQLite, repositories, seeding
└── SmartHub.Api/             # Controllers, auth, middleware, DI setup
```

**Key Tech:**
- .NET 10 Web API with minimal APIs style controllers
- Entity Framework Core 10 + PostgreSQL
- MediatR (CQRS pattern — shows architectural maturity)
- FluentValidation
- AutoMapper
- JWT Bearer + Refresh Tokens (ASP.NET Core Identity)
- Swagger/OpenAPI with JWT support
- CORS configured for Angular dev server
- Global exception handling middleware
- Seed data (realistic fake data via Bogus library)

### Frontend: Angular 21 + PrimeNG 21

```
web/
├── src/app/
│   ├── core/
│   │   ├── auth/             # AuthService, JWT interceptor, guards
│   │   ├── services/         # Base API service
│   │   └── models/           # Shared interfaces/types
│   ├── layout/               # Shell, sidebar, topbar, breadcrumb
│   ├── features/
│   │   ├── dashboard/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── orders/
│   │   ├── customers/
│   │   └── users/
│   └── shared/               # Reusable components, pipes, directives
```

**Key Tech:**
- Angular 21 standalone components (no NgModules)
- Angular Signals for reactive state
- PrimeNG 21 components: DataTable, Chart, Dialog, TreeTable, Toast, ConfirmDialog, Sidebar, Menu
- PrimeFlex for layout
- RxJS for API streams
- Angular Router with lazy-loaded feature routes
- JWT interceptor + refresh token interceptor
- Reactive Forms with validation

---

## Files to Create

### Backend (SmartHub.Api solution)
- `src/api/SmartHub.sln`
- Domain: Product, Category, Order, OrderItem, Customer, ApplicationUser entities
- Application: CQRS handlers for each entity (GetList, GetById, Create, Update, Delete)
- Infrastructure: AppDbContext, migrations, seed data
- Api: AuthController, ProductsController, CategoriesController, OrdersController, CustomersController, UsersController, DashboardController

### Frontend (Angular app)
- `src/web/` — Angular 21 project
- Layout shell with PrimeNG Sidebar navigation
- 6 feature modules (dashboard, products, categories, orders, customers, users)
- Core auth service + interceptors
- Shared components (status badge, confirm dialog wrapper, page header)
- Environment configs

### Configuration
- `src/api/SmartHub.Api/appsettings.json` (no secrets hardcoded)
- `.env.example` for environment variables
- `README.md` with setup instructions

---

## Seed Data Plan
- 5 categories (Electronics, Clothing, Books, Home & Garden, Sports)
- 50 products spread across categories
- 100 customers
- 200 orders with order items
- 3 users: admin@smarthub.com / manager@smarthub.com / viewer@smarthub.com

---

## Test Strategy
- Backend: xUnit unit tests for Application layer handlers (key business logic)
- Frontend: No automated tests in Phase 1 (portfolio focus — manual verification)

---

## Build & Run Commands

```bash
# Backend
cd src/api
dotnet build SmartHub.sln
dotnet run --project SmartHub.Api

# Frontend
cd src/web
npm install
npm start   # ng serve --proxy-config proxy.conf.json
```

---

## Completion Status
- [x] Phase 1 — Plan confirmed
- [x] Phase 2 — Backend implementation
- [x] Phase 2 — Frontend implementation
- [x] Phase 3 — Build & verify (dotnet build ✅, ng build ✅)
- [x] Phase 4 — Summary & docs

**Completed:** 2026-04-20
