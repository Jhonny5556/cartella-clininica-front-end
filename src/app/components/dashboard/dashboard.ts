import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatCardModule, MatIconModule, MatButtonModule, MatRippleModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent implements OnInit {

  // Variabili che useremo nell'HTML
  areaSelezionata: string | null = '';
  nomeVisualizzato: string = ''; 

  constructor(private router: Router) {}

  ngOnInit() {
    // 1. Recuperiamo i dati salvati nel Login
    this.areaSelezionata = sessionStorage.getItem('areaNome');
    const cognome = sessionStorage.getItem('userCognome');
    const ruolo = sessionStorage.getItem('userRuolo');

    // 2. Creiamo la scritta personalizzata (Dr. o Infermiere)
    if (cognome) {
      const ruoloUpper = ruolo ? ruolo.toUpperCase() : '';

      if (ruoloUpper === 'MEDICO') {
        this.nomeVisualizzato = `Dr. ${cognome}`;
      } else if (ruoloUpper === 'INFERMIERE') {
        this.nomeVisualizzato = `Infermiere ${cognome}`;
      } else {
        this.nomeVisualizzato = cognome;
      }
    } else {
      this.nomeVisualizzato = 'Utente';
    }
  }

  // --- QUESTA È LA FUNZIONE MODIFICATA PER FIXARE L'ERRORE 400 ---
  vaiAlReparto(reparto: string) {
    console.log('Reparto selezionato:', reparto);

    //Qui mappiamo il nome del pulsante al token che Java vuole
    //devono essere identici a quelli del backend.
    let token = '';

    if (reparto === 'Cardiologia') {
      token = 'token-cardiologia';
    } else if (reparto === 'Ortopedia') {
      token = 'token-ortopedia';
    } else if (reparto === 'Urologia') {
      token = 'token-urologia';
    } else if (reparto === 'Chirurgia') {
      token = 'token-chirurgia';
    }

    // 2. Salviamo il TOKEN con la chiave 'repartoToken'
    //questa chiave viene letta dall'auth.interceptor.ts
    sessionStorage.setItem('repartoToken', token);

    // 3. Salviamo anche il nome del reparto per mostrarlo nella pagina pazienti
    sessionStorage.setItem('repartoNome', reparto);

    // Andiamo alla pagina
    this.router.navigate(['/pazienti']);
  }

  logout() {
    sessionStorage.clear();// Pulisce tutti i dati salvati nella sessionStorage
    this.router.navigate(['/login']);
  }
}