import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';

// Import SweetAlert2
import Swal from 'sweetalert2';

import { PazienteService, Paziente } from '../../services/paziente.service';

@Component({
  selector: 'app-aggiungi-paziente',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'it-IT' }
  ],
  templateUrl: './aggiungi-paziente.html',
  styleUrl: './aggiungi-paziente.css'
})
export class AggiungiPazienteComponent implements OnInit {

  minDate = new Date(); // Per Data Ingresso (oggi)
  maxDate = new Date(); // Per Data Nascita (non può essere nel futuro)
  
  pazienteId: number | null = null;
  form: FormGroup;

  @Input() idRepartoForzato: number | null = null; // qui riceve id dalla lista
  @Output() pazienteAggiunto = new EventEmitter<void>(); // qui invece ci avvisaq quando finisce il salvataggio

  constructor(private fb: FormBuilder, private pazienteService: PazienteService) {
    this.form = this.fb.group({
      nome: ['', Validators.required],
      cognome: ['', Validators.required],
      dataIngresso: [new Date(), Validators.required],
      dataNascita: ['', Validators.required], // Campo Data Nascita
      stato: ['ATTESA', Validators.required]
    });
  }

  ngOnInit() {
    // Questo serve a riempire il form quando clicchi modifica
    this.pazienteService.pazienteSelezionato$.subscribe((p) => {
      if (p) {
      // C'è un paziente da modificare!
      console.log("TROVATO PAZIENTE NELLA BACHECA:", p.id);
      this.pazienteId = p.id;
      
      this.form.patchValue({
        nome: p.nome,
        cognome: p.cognome,
        dataIngresso: p.dataIngresso,
        dataNascita: p.dataNascita,
        stato: p.stato
    }); 
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }else {
      this.resetForm(false); // Selezione null, pulisce il form ma non la bacheca
    }
    });
  }



  //qui gestisce il metodo che quasndo si preme il bottone salva 
  onSubmit() {
    if (this.form.valid) {
      const formVal = this.form.value;

      // Creiamo l'oggetto da inviare al backend
      const nuovoPaziente: Paziente = {
        id: this.pazienteId ? this.pazienteId : 0,
        nome: formVal.nome,
        cognome: formVal.cognome,
        dataIngresso: formVal.dataIngresso,
        dataNascita: formVal.dataNascita,
        stato: formVal.stato,
        // Se c'è un reparto forzato (es. siamo dentro Cardiologia), lo colleghiamo
       reparto: this.idRepartoForzato ? { id: this.idRepartoForzato, nome: '' } : undefined
      };

     //qui avviene la logica del sallvataggio
      
      if (this.pazienteId) {
        //Modifica esistente
        this.pazienteService.update(nuovoPaziente).subscribe({
          next: () => {
            this.resetForm();
            this.pazienteAggiunto.emit(); // Aggiorna la lista
            
            //per gli alert ho usato sweetalert2 , qui sotto c'è un esempio di alert di successo dopo la modifica
            Swal.fire({
              icon: 'success',
              title: 'Modificato!',
              text: 'Il paziente è stato aggiornato correttamente',
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Errore', 'Impossibile modificare il paziente.', 'error');
          }
        });

      } else {
        // qui invece avviene l'inserimento di un nuovo paziente
        this.pazienteService.insert(nuovoPaziente).subscribe({
          next: () => {
            this.resetForm();
            this.pazienteAggiunto.emit(); // Aggiorna la lista

            Swal.fire({
              icon: 'success',
              title: 'Salvato!',
              text: 'Paziente aggiunto correttamente',
              confirmButtonText: 'Ok'
            });
          },
          error: (err) => {
            console.error(err);
            //Qui mettiamo la gsestione dei nomi duplicati e ci spedisce eerrore 409
            if (err.status === 409) {
               Swal.fire({
                 icon: 'warning',
                 title: 'Attenzione',
                 text: 'Esiste già un paziente con questo Nome e Cognome!',
                 confirmButtonColor: '#f0ad4e'
               });
            } else {
               Swal.fire('Errore', 'Errore durante il salvataggio.', 'error');
            }
          }
        });
      }
    }
  }

  resetForm(pulisciBacheca : boolean = true) {
    this.form.reset({
      dataIngresso: new Date(),
      stato: 'ATTESA'
    });
    this.pazienteId = null; // Torniamo in modalità "Aggiungi"

    if (pulisciBacheca) {
      this.pazienteService.selezionaPaziente(null); // Pulisce la bacheca
  }
}
}