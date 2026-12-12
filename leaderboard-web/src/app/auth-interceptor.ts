import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_URL } from './api-config';
import { AuthService } from './auth.service';

// Un interceptor se ejecuta con CADA petición HTTP antes de enviarla.
// Este añade la cabecera "Authorization: Bearer <token>" si hay una sesión iniciada,
// para no tener que ponerla a mano en cada llamada a la API.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).token();

  // Solo se envía el token a NUESTRA API, nunca a otros servidores
  if (token && req.url.startsWith(API_URL)) {
    return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }
  return next(req);
};
