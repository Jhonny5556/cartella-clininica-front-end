import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';

// Definiamo l'interfaccia per il Reparto 
export interface Reparto {
  id: number;
  nome: string;
  idArea?: number;
}

// 2. Aggiorniamo l'interfaccia Paziente
export interface Paziente {
  dataNascita: string;
  id: number;
  nome: string;
  cognome: string;
  dataIngresso: string;
  stato: string;
  reparto?: Reparto; 
}

@Injectable({
  providedIn: 'root'
})
export class PazienteService {
  pazienteDaModificare: any;
  selezionaPaziente(paziente: Paziente | null ): void {
    this.pazienteDaModficare.next(paziente);
  }

  // URL base del backend
  private apiUrl = 'http://localhost:8080/api/pazienti';

  //Qui creiamo la bacheha per la modifica inizialmente nulla
 private pazienteDaModficare= new BehaviorSubject<Paziente | null>(null);

 // qui esportiamo l'osservabile per gli altri componenti
  pazienteSelezionato$ = this.pazienteDaModficare.asObservable();

  constructor(private http: HttpClient) { }

  // qui prendiamo tutti i pazienti
  getAll(): Observable<Paziente[]> {
    return this.http.get<Paziente[]>(this.apiUrl);
  }

  // qui chiedee al backend i pazaienti di un reparto specifico 
  getPazientiByReparto(idReparto: number): Observable<Paziente[]> {
   //qui avviene la chiamat localhost per il reparto
    return this.http.get<Paziente[]>(`${this.apiUrl}/reparto/${idReparto}`);
  }

  //  METODO PER INSERIRE UN NUOVO PAZIENTE
  insert(paziente: Paziente): Observable<Paziente> {
    return this.http.post<Paziente>(this.apiUrl, paziente);
  }

  // METODO PER ELIMINARE UN PAZIENTE
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // METODO PER MODIFICARE I DATI DEL PAZIENTE
  update(paziente: Paziente): Observable<Paziente> {
    return this.http.put<Paziente>(`${this.apiUrl}/${paziente.id}`, paziente);
  }

  // METODO PER CERCARE UN SINGOLO PAZIENTE PER ID 
  getById(id: number): Observable<Paziente> {
    return this.http.get<Paziente>(`${this.apiUrl}/${id}`);
  }
}