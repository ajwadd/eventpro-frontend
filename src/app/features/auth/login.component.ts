import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container" style="max-width: 460px; margin-top: 3rem;">
      <div class="card">
        <h1 style="font-size: 1.6rem; margin-bottom: 0.4rem;">Connexion</h1>
        <p class="muted" style="margin-bottom: 1.5rem;">Accédez à votre espace EventPro</p>

        @if (error) {
          <div class="alert alert-error">{{ error }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" class="input" type="email" [(ngModel)]="email" name="email" required placeholder="exemple@eventpro.ma" />
          </div>

          <div class="form-group">
            <label for="password">Mot de passe</label>
            <input id="password" class="input" type="password" [(ngModel)]="motDePasse" name="motDePasse" required placeholder="••••••••" />
          </div>

          <button class="btn btn-primary" type="submit" style="width: 100%;" [disabled]="loading">
            {{ loading ? 'Connexion...' : 'Se connecter' }}
          </button>
        </form>

        <p class="muted" style="margin-top: 1.25rem; text-align: center; font-size: 0.9rem;">
          Pas encore de compte ? <a routerLink="/register" style="color: #818cf8; font-weight: 600;">Créer un compte</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  email = '';
  motDePasse = '';
  loading = false;
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.error = '';
    this.loading = true;
    this.auth.login({ email: this.email, motDePasse: this.motDePasse }).subscribe({
      next: (res) => {
        this.loading = false;
        const role = res.data.role;
        if (role === 'ORGANISATEUR' || role === 'ADMIN') {
          this.router.navigate(['/organizer']);
        } else if (role === 'AGENT') {
          this.router.navigate(['/check-in']);
        } else {
          this.router.navigate(['/events']);
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = err.error?.message || 'Identifiants invalides.';
      }
    });
  }
}
