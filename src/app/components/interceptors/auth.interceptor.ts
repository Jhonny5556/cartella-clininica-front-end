import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  
  // 1. Recuperiamo l'ID dell'area scelta (se esiste)
  // Nota: Assicurati che quando scegli l'area, la salvi con questo nome chiave!
  const areaId = sessionStorage.getItem('areaSelezionataId'); 

  // 2. Se abbiamo un'area, cloniamo la richiesta e aggiungiamo l'Header
  if (areaId) {
    const reqConHeader = req.clone({
      setHeaders: {
        // "X-" è lo standard per gli header personalizzati
        'X-Area-ID': areaId 
      }
    });
    // Passiamo la richiesta modificata
    return next(reqConHeader);
  }

  // 3. Se non c'è area, passa la richiesta originale
  return next(req);
};