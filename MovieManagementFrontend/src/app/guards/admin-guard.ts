import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthSessionService } from '../services/auth-session';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const authSession = inject(AuthSessionService);
  if (!authSession.isAuthenticated()) {
    authSession.clear();
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: '/admin-dashboard' } });
  }

  if (authSession.getRole() !== 'Admin') {
    return router.createUrlTree(['/']);
  }

  return true;
};
