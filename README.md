# SmartHub Admin — Portfolio Project

A full-stack admin dashboard showcasing **.NET 10** + **Angular 19** + **PrimeNG 19** capabilities.

## Stack

| Layer | Technology |
|---|---|
| Backend | .NET 10 · ASP.NET Core Web API · Clean Architecture |
| ORM | Entity Framework Core 10 + Npgsql (PostgreSQL) |
| Pattern | CQRS with MediatR · FluentValidation |
| Auth | ASP.NET Core Identity · JWT + Refresh Tokens |
| Frontend | Angular 19 (standalone + signals) |
| UI Library | PrimeNG 19 · PrimeFlex |
| API Docs | Scalar (OpenAPI) |

## Features

- **Dashboard** — KPI cards, sales trend chart, order status donut, top products bar chart, recent orders table
- **Products** — Server-side paginated DataTable, CRUD dialogs, bulk delete, stock status badges
- **Categories** — PrimeNG TreeTable with nested categories, CRUD
- **Orders** — List with status/date filters, order detail panel, status workflow
- **Customers** — CRUD with order history side panel
- **Users** — Role management (Admin / Manager / Viewer)
- **Auth** — JWT login, refresh token, role-based route guards

## Getting Started

### Prerequisites
- .NET 10 SDK
- Node.js 20+
- PostgreSQL (running locally or via Docker)

### Backend

```bash
# 1. Configure database (copy example and fill in your credentials)
cp src/api/SmartHub.Api/appsettings.Example.json src/api/SmartHub.Api/appsettings.Development.json
# Edit DefaultConnection and Jwt:Secret

# 2. Run (migrations + seed data run automatically on startup)
cd src/api
dotnet run --project SmartHub.Api
# API: http://localhost:5000
# Scalar docs: http://localhost:5000/scalar
```

### Frontend

```bash
cd src/web
npm install
npm start
# App: http://localhost:4200
```

### Demo Accounts

| Email | Password | Role |
|---|---|---|
| admin@smarthub.com | Admin@123 | Admin |
| manager@smarthub.com | Admin@123 | Manager |
| viewer@smarthub.com | Admin@123 | Viewer |

### Docker (PostgreSQL quick start)

```bash
docker run -d --name smarthub-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=smarthub_dev -p 5432:5432 postgres:16
```

## Project Structure

```
admin-dashboard/
├── src/
│   ├── api/                    # .NET 10 Clean Architecture
│   │   ├── SmartHub.Domain/    # Entities, enums
│   │   ├── SmartHub.Application/  # CQRS commands/queries, DTOs
│   │   ├── SmartHub.Infrastructure/  # EF Core, handlers, JWT, seed
│   │   └── SmartHub.Api/       # Controllers, middleware, Program.cs
│   └── web/                    # Angular 19 app
│       └── src/app/
│           ├── core/           # Auth service, interceptors, guards
│           ├── layout/         # Shell, sidebar, topbar
│           └── features/       # dashboard, products, categories, orders, customers, users
└── docs/
    └── CURRENT_PLAN.md
```
