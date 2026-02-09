import { ApplicationConfig, provideZoneChangeDetection, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// 1. IMPORT NECESSARI
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { authInterceptor } from './auth-interceptor';

// Import per la lingua italiana
import localeIt from '@angular/common/locales/it';
import { registerLocaleData } from '@angular/common';

registerLocaleData(localeIt);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    
    // 2. ATTIVIAMO INTERNET E L'INTERCEPTOR
    provideHttpClient(withInterceptors([authInterceptor])), 
    
    provideAnimationsAsync(),
    
    // Impostiamo l'italiano
    { provide: LOCALE_ID, useValue: 'it-IT' }
  ]
};