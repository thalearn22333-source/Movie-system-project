import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthSessionService } from '../services/auth-session';

export const authGuard: CanActivateFn = (route, state) => {
  const authSession = inject(AuthSessionService);
  if (authSession.isAuthenticated()) {
    return true;
  }

  authSession.clear();
  const router = inject(Router);
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
