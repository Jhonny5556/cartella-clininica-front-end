import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login';
import { DashboardComponent } from './components/dashboard/dashboard';
import { ListaPazienti } from './components/lista-pazienti/lista-pazienti';

export const routes: Routes = [
  // 1. LA REGOLA D'ORO (Mancava questa!)
  // Appena apri il sito (percorso vuoto), vai subito a 'login'
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'login', component: LoginComponent },

  { path: 'dashboard', component: DashboardComponent },

  { path: 'pazienti', component: ListaPazienti },

  // 2. WILDCARD (Per indirizzi sbagliati)
  // Se uno scrive un indirizzo a caso, portalo al login (non al vuoto!)
  { path: '**', redirectTo: 'login' }
];