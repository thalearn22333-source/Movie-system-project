import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthSessionService } from '../services/auth-session';

export const staffGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const authSession = inject(AuthSessionService);
  if (!authSession.isAuthenticated()) {
    authSession.clear();
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  const role = authSession.getRole();
  if (role !== 'Admin' && role !== 'Staff') {
    return router.createUrlTree(['/']);
  }

  return true;
};
