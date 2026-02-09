import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http'; 
import { AuthService } from '../../services/auth.service'; 

// Material Imports
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatInputModule, MatButtonModule, 
    MatFormFieldModule, MatCardModule, MatIconModule, MatSelectModule
  ],
  templateUrl: './login.html', 
  styleUrl: './login.css',
})
export class LoginComponent implements OnInit {
  
  username = '';
  password = '';
  selectedAreaId: number | null = null; // L'ID dell'area scelta (1, 2, etc.)
  listaAree: any[] = []; // La lista per riempire la tendina
  erroreMsg = ''; 

  constructor(
    private router: Router,
    private authService: AuthService, // Assicurati che il service supporti l'invio dell'area!
    private http: HttpClient
  ) {}

  ngOnInit() {
    // Carichiamo la lista delle Aree per la tendina
    this.http.get<any[]>('http://localhost:8080/api/auth/public/aree').subscribe({
      next: (data) => this.listaAree = data,
      error: (err) => console.error("Errore caricamento aree", err)
    });
  }

  accedi() {
    this.erroreMsg = '';

    // Controlliamo che abbia scelto anche l'area, senza la quale Java risponde con 400
    if (this.username.trim().length > 0 && 
        this.password.trim().length > 0 && 
        this.selectedAreaId !== null) {
      
      // Prepariamo l'oggetto completo da mandare a Java
      //Qui spediamo tutto quello che Java si aspetta
      const datiLogin = {
        username: this.username,
        password: this.password,
        idArea: this.selectedAreaId 
        
      };

      // Chiamiamo il server per fare il login
      this.http.post<any>('http://localhost:8080/api/auth/login', datiLogin).subscribe({
        
        next: (response: any) => {
          console.log("Login OK!", response);
          
          // 1. Salviamo i dati 
          sessionStorage.setItem('userCognome', response.cognome);
          sessionStorage.setItem('userRuolo', response.ruolo);
          sessionStorage.setItem('areaNome', response.areaNome);
          // 2. Salviamo il codice mascherato dell'Area
          // Java ci risponderà con un token per l'area e lo maschereremo come 'areaToken'
          sessionStorage.setItem('areaToken', response.codiceArea);
          
          this.router.navigate(['/dashboard']);
        },
        
        error: (err: any) => {
          console.error("Login fallito:", err);
          this.erroreMsg = "Credenziali errate o Area non valida!";
        }
      });

    } else {
      this.erroreMsg = "Compila tutti i campi e scegli l'Area!";
    }
  }
}