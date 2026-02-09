import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  
  // Recuperiamo il token del Reparto (se esiste)
  const tokenReparto = sessionStorage.getItem('repartoToken');

  // Se c'è il token, lo attacchiamo alla richiesta
  if (tokenReparto) {
    const nuovaRichiesta = req.clone({
      setHeaders: {
        'Reparto-Token': tokenReparto  //ora recupera il token con la chiave 'repartoToken' e lo aggiunge all'header 'Reparto-Token' 
        // di ogni richiesta http
      }
    });
    return next(nuovaRichiesta);
  }

  // Se non c'è, mndiamo la richiesta di errore 404 al server
  return next(req);
};