import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { MovieDetails } from './pages/movie-details/movie-details';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { Profile } from './pages/profile/profile';
import { authGuard } from './guards/auth-guard';
import { MyBookings } from './pages/my-bookings/my-bookings';
import { Booking } from './pages/booking/booking';
import { MyPayments } from './pages/my-payments/my-payments';
import { adminGuard } from './guards/admin-guard';
import { staffGuard } from './guards/staff-guard';
export const routes: Routes = [
  {
    path: '',
    component: Home,
  },
  {
    path: 'register',
    component: Register,
  },
  {
    path: 'login',
    component: Login,
  },
  {
    path: 'movies/:id',
    component: MovieDetails,
  },
  {
    path: 'profile',
    component: Profile,
    canActivate: [authGuard],
  },
  {
    path: 'my-bookings',
    component: MyBookings,
    canActivate: [authGuard],
  },
  {
    path: 'booking',
    component: Booking,
    canActivate: [authGuard],
  },
  {
    path: 'payment',
    loadComponent: () =>
      import('./pages/payment/payment').then((m) => m.Payment),
    canActivate: [authGuard],
  },
  {
    path: 'my-payments',
    component: MyPayments,
    canActivate: [authGuard],
  },
  {
    path: 'admin-payments',
    loadComponent: () =>
      import('./pages/admin-payments/admin-payments').then((m) => m.AdminPayments),
    canActivate: [staffGuard],
  },
  {
    path: 'admin-dashboard',
    loadComponent: () =>
      import('./pages/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard),
    canActivate: [staffGuard],
  },
  {
    path: 'admin-bookings',
    loadComponent: () =>
      import('./pages/admin-bookings/admin-bookings').then((m) => m.AdminBookings),
    canActivate: [staffGuard],
  },
  {
    path: 'admin-reviews',
    loadComponent: () =>
      import('./pages/admin-reviews/admin-reviews').then((m) => m.AdminReviews),
    canActivate: [staffGuard],
  },
  {
    path: 'admin-movies',
    loadComponent: () =>
      import('./pages/admin-movies/admin-movies').then((m) => m.AdminMovies),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-categories',
    loadComponent: () =>
      import('./pages/admin-categories/admin-categories').then((m) => m.AdminCategories),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-directors',
    loadComponent: () =>
      import('./pages/admin-directors/admin-directors').then((m) => m.AdminDirectors),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-actors',
    loadComponent: () =>
      import('./pages/admin-actors/admin-actors').then((m) => m.AdminActors),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-cinemas',
    loadComponent: () =>
      import('./pages/admin-cinemas/admin-cinemas').then((m) => m.AdminCinemas),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-cinema-rooms',
    loadComponent: () =>
      import('./pages/admin-cinema-rooms/admin-cinema-rooms').then((m) => m.AdminCinemaRooms),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-seats',
    loadComponent: () =>
      import('./pages/admin-seats/admin-seats').then((m) => m.AdminSeats),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-showtimes',
    loadComponent: () =>
      import('./pages/admin-showtimes/admin-showtimes').then((m) => m.AdminShowtimes),
    canActivate: [adminGuard],
  },
  {
    path: 'admin-reports',
    loadComponent: () =>
      import('./pages/admin-reports/admin-reports').then((m) => m.AdminReportsComponent),
    canActivate: [staffGuard],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
