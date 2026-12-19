import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container" style="max-width: 500px; margin-top: 2rem;">
      <div class="card">
        <h1 style="font-size: 1.6rem; margin-bottom: 0.4rem;">Créer un compte</h1>
        <p class="muted" style="margin-bottom: 1.5rem;">Rejoignez EventPro en tant que Client ou Organisateur</p>

        @if (error) {
          <div class="alert alert-error">{{ error }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="role">Type de compte</label>
            <select id="role" [(ngModel)]="role" name="role">
              <option value="CLIENT">Client (Réserver & acheter des billets)</option>
              <option value="ORGANISATEUR">Organisateur (Créer événements & promos)</option>
            </select>
          </div>

          <div class="form-group">
            <label for="nom">Nom complet</label>
            <input id="nom" class="input" type="text" [(ngModel)]="nom" name="nom" required placeholder="Karim Alami" />
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" class="input" type="email" [(ngModel)]="email" name="email" required placeholder="karim@example.com" />
          </div>

          <div class="form-group">
            <label for="motDePasse">Mot de passe (min. 8 caractères)</label>
            <input id="motDePasse" class="input" type="password" [(ngModel)]="motDePasse" name="motDePasse" required minlength="8" placeholder="••••••••" />
          </div>

          @if (role === 'CLIENT') {
            <div class="form-group">
              <label for="telephone">Téléphone</label>
              <input id="telephone" class="input" type="text" [(ngModel)]="telephone" name="telephone" placeholder="+212600112233" />
            </div>
          } @else {
            <div class="form-group">
              <label for="nomOrganisation">Nom de l'organisation</label>
              <input id="nomOrganisation" class="input" type="text" [(ngModel)]="nomOrganisation" name="nomOrganisation" placeholder="Festival Prod Maroc" />
            </div>
          }

          <button class="btn btn-primary" type="submit" style="width: 100%;" [disabled]="loading">
            {{ loading ? 'Création...' : 'Créer mon compte' }}
          </button>
        </form>

        <p class="muted" style="margin-top: 1.25rem; text-align: center; font-size: 0.9rem;">
          Déjà inscrit ? <a routerLink="/login" style="color: #818cf8; font-weight: 600;">Se connecter</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  role: 'CLIENT' | 'ORGANISATEUR' = 'CLIENT';
  nom = '';
  email = '';
  motDePasse = '';
  telephone = '';
  nomOrganisation = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error = '';
    this.loading = true;
    this.auth.register({
      nom: this.nom,
      email: this.email,
      motDePasse: this.motDePasse,
      role: this.role,
      telephone: this.role === 'CLIENT' ? this.telephone : undefined,
      nomOrganisation: this.role === 'ORGANISATEUR' ? this.nomOrganisation : undefined
    }).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate([this.role === 'ORGANISATEUR' ? '/organizer' : '/events']);
      },
      error: (err) => {
        this.loading = false;
        const fieldErrors = err.error?.fieldErrors
          ? Object.values(err.error.fieldErrors).join(' • ')
          : '';
        this.error = fieldErrors || err.error?.message || `Erreur (${err.status || 'réseau'}) : vérifiez que le serveur Angular a été relancé avec npm start.`;
      }
    });
  }
}
