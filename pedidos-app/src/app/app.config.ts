import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app.routes';

// appConfig es la configuración global de Angular
// Acá le decimos qué servicios están disponibles 
// para toda la aplicación
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    // provideHttpClient habilita el servicio HttpClient
    // en toda la app — sin esto Angular no puede 
    // hacer peticiones HTTP
    provideHttpClient()
  ]
};