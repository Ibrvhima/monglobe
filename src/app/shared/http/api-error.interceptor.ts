import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, retry, throwError } from 'rxjs';

import { ToastService } from '../toast/toast.service';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const isGet = req.method.toUpperCase() === 'GET';

  const stream$ = isGet ? next(req).pipe(retry(1)) : next(req);

  return stream$.pipe(
    catchError((err: unknown) => {
      let message = 'Une erreur est survenue.';

      if (err instanceof HttpErrorResponse) {
        if (err.status === 0) {
          message = 'Impossible de contacter le serveur. Vérifie ta connexion.';
        } else if (err.status === 404) {
          message = 'Ressource introuvable (404).';
        } else if (err.status >= 500) {
          message = 'Erreur serveur. Réessaie plus tard.';
        } else {
          message = err.error?.message ?? `Erreur (${err.status}).`;
        }
      }

      toast.show(message, 'error');
      return throwError(() => err);
    })
  );
};
