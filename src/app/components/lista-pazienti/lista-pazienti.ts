import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';

//moduli
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTooltipModule } from '@angular/material/tooltip';
import Swal from 'sweetalert2';


// Servizi
import { PazienteService, Paziente } from '../../services/paziente.service';

// Import del componente AggiungiPaziente
import { AggiungiPazienteComponent } from '../aggiungi-paziente/aggiungi-paziente';

@Component({
  selector: 'app-lista-pazienti',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatToolbarModule,
    MatExpansionModule,
    MatTooltipModule,
    RouterModule,
    AggiungiPazienteComponent
  ],
  providers: [],
  templateUrl: './lista-pazienti.html',
  styleUrl: './lista-pazienti.css'
})
export class ListaPazienti implements OnInit {

  dataSource = new MatTableDataSource<Paziente>();
  
  
  displayedColumns: string[] = ['id', 'nome', 'cognome', 'dataNascita', 'dataIngresso', 'stato', 'idReparto', 'azioni'];

  repartoCorrente = sessionStorage.getItem('repartoSelezionato') || 'Generale';
  idRepartoSelezionato: number | null = null; 

  constructor(
    private pazienteService: PazienteService,
    private router: Router,
    private route: ActivatedRoute // per accedere ai parametri dell'Url
  ) { }

  ngOnInit(): void {
    // Legge il parametro 'id' dalla rotta 
    const idParam = this.route.snapshot.paramMap.get('id');
    console.log("Reparto selezionato ID: " + idParam);
    if (idParam) {
      // Siamo in un reparto specifico e carica tutti i piazienti di quel reparto
      this.idRepartoSelezionato = Number(idParam);

      console.log("Carico pazienti del reparto ID: " + this.idRepartoSelezionato);
      this.caricaPazientiReparto(this.idRepartoSelezionato);
    } else {
      // Siamo in vista generale e carica tutti i pazienti
      console.log("Carico tutti i pazienti (Generale)");
      this.caricaTuttiPazienti();
    }
  }

  // Metodo per caricare tutti i pazienti
  caricaTuttiPazienti() {
    this.pazienteService.getAll().subscribe(data => {
      console.log("Dati pazienti ricevuti:", data);
      this.dataSource.data = data;
    });
  }

  // Carica solo quelli del reparto specifico
  caricaPazientiReparto(id: number) {
    this.pazienteService.getPazientiByReparto(id).subscribe(data => {
      this.dataSource.data = data;
    });
  }

  // Il filtro funziona su qualsiasi dato sia stato caricato (tutti o reparto)
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  elimina(id: number) {
  Swal.fire({
    title: 'Vuoi eliminare il paziente?',
    text: "Non potrai recuperare questo paziente!",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#d33',
    cancelButtonColor: '#3085d6',
    confirmButtonText: 'Si, elimina!',
    denyButtonColor: "No, non eliminare",

  }).then((result) => {
    
    // qui se l'utente clicca si
    if (result.isConfirmed) {
    
      this.pazienteService.delete(id).subscribe({ 
        
        next: () => {
          if (this.idRepartoSelezionato) {
            this.caricaPazientiReparto(this.idRepartoSelezionato);
          } else {
            this.caricaTuttiPazienti();
          }
          Swal.fire('Eliminato!', 'Il paziente è stato rimosso con successo.', 'success');
        },
      
        error: (err) => {
          Swal.fire("Errore", "Si è verificato un errore durante l'eliminazione.", "error");
          console.error(err);
        }

      });
    }
  });
}

  modifica(paziente: Paziente) {
    this.pazienteService.selezionaPaziente(paziente);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  tornaIndietro() {
    this.router.navigate(['/dashboard']);
  }
}

