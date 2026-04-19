# SmartHub Admin — CLAUDE.md

## Project Overview
Full-stack portfolio project: .NET 10 Web API + Angular 21 + PrimeNG 21 admin dashboard.

## Structure
```
admin-dashboard/
├── src/
│   ├── api/        .NET 10 Clean Architecture solution
│   └── web/        Angular 21 standalone app
└── docs/
```

## Tech Stack

### Backend
- **Runtime:** .NET 10
- **Framework:** ASP.NET Core Web API
- **ORM:** Entity Framework Core 10 with Npgsql (PostgreSQL)
- **Pattern:** Clean Architecture — Domain / Application / Infrastructure / Api
- **CQRS:** MediatR
- **Validation:** FluentValidation
- **Mapping:** AutoMapper
- **Auth:** ASP.NET Core Identity + JWT Bearer + Refresh Tokens
- **Docs:** Scalar (OpenAPI)
- **Seed:** Bogus
- **Solution:** `src/api/SmartHub.sln`

### Frontend
- **Framework:** Angular 21 (standalone components, no NgModules)
- **UI Library:** PrimeNG 21
- **Layout:** PrimeFlex
- **State:** Angular Signals
- **HTTP:** HttpClient with JWT + refresh interceptors
- **Routing:** Lazy-loaded feature routes with role guards

## Coding Standards

### Backend
- Use record types for DTOs
- MediatR handlers return `Result<T>` or throw domain exceptions
- All controllers use `[ApiController]` + `[Route("api/[controller]")]`
- Never hardcode connection strings — use `IConfiguration` / env vars
- Migrations generated via `dotnet ef migrations add` — never handwritten
- Seed data runs on startup only if DB is empty (check via `context.Products.Any()`)

### Frontend
- All components are standalone (`standalone: true`)
- Use `inject()` function instead of constructor injection
- Use `signal()` / `computed()` for local state
- Services use `providedIn: 'root'`
- Feature folders: `features/<name>/<name>.component.ts` + `<name>.routes.ts`
- No barrel `index.ts` exports — import directly

## Build Commands
```bash
# Backend
cd src/api && dotnet build SmartHub.sln
cd src/api && dotnet run --project SmartHub.Api

# Frontend
cd src/web && npm install && npm start
```

## Environment
- Backend connection string in `appsettings.Development.json` (not committed — use example file)
- Angular API base URL in `src/environments/environment.ts`
- Demo credentials: admin@smarthub.com / manager@smarthub.com / viewer@smarthub.com — Password: `Admin@123`
