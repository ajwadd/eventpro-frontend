import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="nav-inner">
        <a routerLink="/events" class="brand">🎟️ Event<span>Pro</span></a>

        <nav class="nav-links">
          <a routerLink="/events" routerLinkActive="active">Événements</a>

          @if (auth.hasRole('CLIENT', 'ADMIN')) {
            <a routerLink="/reservations" routerLinkActive="active">Réservations</a>
          }
          @if (auth.isAuthenticated()) {
            <a routerLink="/tickets" routerLinkActive="active">Billets</a>
          }
          @if (auth.hasRole('AGENT', 'ADMIN')) {
            <a routerLink="/check-in" routerLinkActive="active">Check-In</a>
          }
          @if (auth.hasRole('ORGANISATEUR', 'ADMIN')) {
            <a routerLink="/organizer" routerLinkActive="active">Organisateur</a>
          }
        </nav>

        <div class="nav-actions">
          @if (auth.currentUser(); as user) {
            <span class="badge badge-role">{{ user.role }}</span>
            <span class="user-name">{{ user.nom }}</span>
            <button class="btn btn-secondary" style="padding: 0.4rem 0.85rem;" (click)="auth.logout()">Déconnexion</button>
          } @else {
            <a routerLink="/login" class="btn btn-secondary" style="padding: 0.45rem 0.9rem;">Connexion</a>
            <a routerLink="/register" class="btn btn-primary" style="padding: 0.45rem 0.9rem;">Inscription</a>
          }
        </div>
      </div>
    </header>

    <main>
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 50;
      background: rgba(11, 15, 25, 0.88);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .nav-inner {
      max-width: 1180px;
      margin: 0 auto;
      padding: 0.85rem 1.25rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .brand {
      font-size: 1.35rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    .brand span {
      color: var(--primary);
    }
    .nav-links {
      display: flex;
      gap: 1.25rem;
      align-items: center;
    }
    .nav-links a {
      color: var(--muted);
      font-weight: 600;
      font-size: 0.92rem;
      transition: color 0.15s;
    }
    .nav-links a:hover, .nav-links a.active {
      color: var(--text);
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.7rem;
    }
    .user-name {
      font-size: 0.88rem;
      font-weight: 600;
    }
  `]
})
export class AppComponent {
  constructor(public auth: AuthService) {}
}
