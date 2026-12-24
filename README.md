# MovieZone - Full-Stack Movie Management System

MovieZone is a full-stack cinema management application for discovering movies, browsing showtimes, booking seats, managing payments, writing reviews, and operating a staff/admin back office.

The repository contains:

- `MovieManagementFrontend/` - Angular 22 single-page application
- `MovieManagementAPI/` - ASP.NET Core 10 Web API

## Key Features

### Customer experience

- Browse, search, filter, and view movie details
- Featured-movie slideshow and scroll animations
- Watch trailers in a modal
- View showtimes and select seats
- Review bookings before confirmation
- Create bookings and manage My Bookings
- Create payments and view My Payments
- Create, edit, and delete reviews
- View and update profile information
- Register, login, logout, and return to protected pages after authentication

### Staff/Admin experience

- Dashboard statistics and charts
- Manage bookings and payments
- Admin or Staff report access depending on API permissions
- Admin CRUD for movies, categories, directors, actors, cinemas, rooms, seats, and showtimes
- Revenue, booking, movie popularity, payment, and customer reports

## Roles

| Role     | Typical permissions                                                 |
| -------- | ------------------------------------------------------------------- |
| Customer | Browse public content, manage own profile/bookings/payments/reviews |
| Staff    | View operational dashboard/report/payment/booking screens           |
| Admin    | Staff capabilities plus administrative CRUD features                |

Frontend route guards improve navigation and UX, but the ASP.NET JWT `[Authorize]` rules are the security boundary.

## Technology Stack

### Frontend

- Angular 22 (standalone components)
- TypeScript
- Tailwind CSS
- RxJS
- Chart.js / ng2-charts
- AOS
- dotLottie Web
- jsPDF

### Backend

- ASP.NET Core 10 Web API
- Entity Framework Core 10
- SQL Server
- ASP.NET Core JWT authentication
- Password hashing via ASP.NET Core Identity
- OpenAPI

## Repository Structure

```text
Movie project/
|-- MovieManagementAPI/
|   |-- Controllers/
|   |-- DTOs/
|   |-- Data/
|   |-- Models/
|   |-- Services/
|   |-- Program.cs
|   `-- appsettings.json
`-- MovieManagementFrontend/
    |-- src/app/
    |   |-- guards/
    |   |-- interceptors/
    |   |-- models/
    |   |-- pages/
    |   `-- services/
    |-- src/environments/
    `-- angular.json
```

## Prerequisites

- Node.js and npm
- Angular CLI (optional if using `npm run`)
- .NET 10 SDK
- SQL Server with SQL Server Express or another accessible SQL Server instance
- Visual Studio/VS Code or another IDE

## Database Configuration

The API default connection is configured in `MovieManagementAPI/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=Movie-Management-System;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

Update the server name, database name, authentication, or credentials for your environment.

No migrations directory is currently included in the repository. Before setup, verify that the `Movie-Management-System` database schema exists or add and apply EF Core migrations. A database backup/script should be provided for a reproducible setup.

## JWT Configuration

JWT issuer and audience are defined in `appsettings.json`. A signing key should not be committed to source control.

Configure the key for local development using .NET User Secrets:

```powershell
cd .\MovieManagementAPI
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "<long-random-secret>"
```

The key should also be supplied through environment variables or a secrets provider in production.

## Run the Backend

```powershell
cd .\MovieManagementAPI
dotnet restore
dotnet run
```

The HTTP launch profile uses `http://localhost:5152`. The HTTPS profile is also defined in `Properties/launchSettings.json`.

API URL:

```text
http://localhost:5152
```

Example:

```text
http://localhost:5152/api/movies
```

## Run the Frontend

```powershell
cd .\MovieManagementFrontend
npm install
npm start
```

Open:

```text
http://localhost:4200
```

Development API configuration is in `src/environments/environment.ts`. Production builds replace it with `src/environments/environment.production.ts`.

## Frontend Routes

| Route                                                                                                                                                  | Access                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| `/`                                                                                                                                                    | Home                                            |
| `/movies/:id`                                                                                                                                          | Movie details                                   |
| `/login`                                                                                                                                               | Login                                           |
| `/register`                                                                                                                                            | Registration                                    |
| `/profile`                                                                                                                                             | Authenticated user                              |
| `/booking`                                                                                                                                             | Authenticated customer/role depending on policy |
| `/payment`                                                                                                                                             | Authenticated                                   |
| `/my-bookings`                                                                                                                                         | Authenticated                                   |
| `/my-payments`                                                                                                                                         | Authenticated                                   |
| `/admin-dashboard`                                                                                                                                     | Admin/Staff where authorized                    |
| `/admin-payments`, `/admin-bookings`, `/admin-reviews`, `/admin-reports`                                                                               | Staff/Admin routes with backend authorization   |
| `/admin-movies`, `/admin-categories`, `/admin-directors`, `/admin-actors`, `/admin-cinemas`, `/admin-cinema-rooms`, `/admin-seats`, `/admin-showtimes` | Admin routes                                    |

## API Areas

- `api/auth`
- `api/movies`
- `api/actors`
- `api/categories`
- `api/directors`
- `api/cinemas`
- `api/cinemarooms`
- `api/seats`
- `api/showtimes`
- `api/bookings`
- `api/payments`
- `api/reviews`
- `api/dashboard`

Dashboard/report endpoints include statistics, booking status, popular movies, monthly revenue, and filtered reports.

## Authentication Flow

1. The customer registers or logs in through the Angular application.
2. ASP.NET Core validates credentials and issues a JWT.
3. Angular stores the session/token in browser local storage.
4. The HTTP interceptor adds `Authorization: Bearer <token>` to API requests.
5. Route guards improve UX.
6. API `[Authorize]` attributes and role checks enforce server-side access.

Tokens and local-storage role values should be considered client session data, not a substitute for server authorization.

## Testing

Frontend:

```powershell
cd .\MovieManagementFrontend
npm test
```

Backend:

```powershell
cd .\MovieManagementAPI
dotnet build
dotnet test
```

The repository may not include a dedicated test project yet; add API integration/unit tests and Angular component/service tests for critical flows.

## Production Notes

- Use environment-specific frontend API URLs.
- Serve or proxy `/api` correctly when using same-origin production configuration.
- Store JWT and database secrets in a deployment secret provider.
- Restrict CORS to deployed frontend origins.
- Use HTTPS and secure cookie/storage decisions appropriate to deployment.
- Do not commit real credentials, JWTs, database backups, or test-account secrets.
- Configure database migrations and seed data.
- Review payment, seat-reservation, and booking confirmation rules for concurrency.

## Troubleshooting

### API says JWT Key is missing

Set `Jwt:Key` through .NET User Secrets or environment variables, then restart the API.

### Login succeeds but profile/authorized requests return 401

- Clear old browser Local Storage tokens.
- Log in again.
- Restart the API after changing the JWT key.
- Confirm issuer/audience values match.

### Angular cannot reach the API

- Confirm the API is running on port 5152.
- Confirm CORS origins in `Program.cs`.
- Confirm `src/environments/environment.ts` points to the expected API URL.

### SQL Server connection fails

- Confirm SQL Server/SQL Express is running.
- Verify the instance name and database.
- Verify Windows or SQL authentication settings.

## License

Add the project's chosen license here if applicable.
