import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthSessionService } from '../services/auth-session';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authSession = inject(AuthSessionService);
  const token = authSession.getToken();

  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });

    return next(authReq).pipe(
      catchError((error) => {
        if (error.status === 401 && !req.url.includes('/api/auth/login')) {
          authSession.clear();
          if (!router.url.startsWith('/login')) {
            router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
          }
        }
        return throwError(() => error);
      }),
    );
  }

  return next(req);
};
