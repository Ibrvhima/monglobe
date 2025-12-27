import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

// Désenregistrer d'éventuels Service Workers obsolètes (utile en dev)
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((regs) => regs.forEach((r) => r.unregister()))
    .catch(() => {
      /* ignore */
    });
}

// Attraper les erreurs de promesse non gérées pour éviter
// "The message port closed before a response was received" non interceptée
if (typeof window !== 'undefined') {
  window.addEventListener(
    'unhandledrejection',
    (event: PromiseRejectionEvent) => {
      try {
        const reason = (event && (event.reason as any)) || '';
        const message = (reason && reason.message) || String(reason || '');
        if (
          message.includes(
            'The message port closed before a response was received'
          )
        ) {
          // log et prévenir le rejet par défaut (empêche l'erreur uncaught)
          // utile en dev quand HMR/WS se reconnecte
          // eslint-disable-next-line no-console
          console.warn('Ignored message-port-closed error:', reason);
          event.preventDefault();
        }
      } catch (e) {
        // safety: do nothing
      }
    }
  );
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes), // <-- Fait connaître le router au composant
    importProvidersFrom(HttpClientModule), // <-- Fournit HttpClient global
  ],
});
