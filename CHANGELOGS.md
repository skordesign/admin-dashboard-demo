# Changelogs

## [1.0.0] — 2026-04-20

### Added
- **Backend:** .NET 10 Clean Architecture solution (Domain / Application / Infrastructure / Api)
- **Domain:** Entities — Product, Category, Order, OrderItem, Customer, ApplicationUser
- **Application:** CQRS with MediatR — commands and queries for all 6 modules
- **Infrastructure:** EF Core 10 + Npgsql (PostgreSQL), JWT service, all MediatR handlers
- **Seed data:** Bogus-generated 5 categories, 50 products, 100 customers, ~250 orders, 3 demo users
- **API:** RESTful controllers for Auth, Dashboard, Products, Categories, Orders, Customers, Users
- **API Docs:** Scalar OpenAPI (dev only)
- **Frontend:** Angular 19 standalone app with PrimeNG 19 and PrimeFlex
- **Auth:** JWT login + refresh token + role guards (Admin/Manager/Viewer)
- **Dashboard:** KPI cards, 12-month sales line chart, order status donut, top products bar, recent orders table
- **Products:** Server-side paginated DataTable with lazy load, sort, search, CRUD dialog, bulk delete
- **Categories:** PrimeNG TreeTable with nested category support, CRUD
- **Orders:** Filtered/paginated table, order detail dialog, status workflow update
- **Customers:** Paginated CRUD table, customer detail with order history
- **Users:** Role management (Admin only), create/edit/delete users
- **EF Migration:** `InitialCreate` migration generated
