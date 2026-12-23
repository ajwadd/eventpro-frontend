import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { TicketResponse } from '../../core/models/api.models';

interface ScanEntry {
  code: string;
  ok: boolean;
  message: string;
  time: Date;
}

@Component({
  selector: 'app-check-in',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container" style="max-width: 760px;">
      <div class="page-header">
        <div>
          <h1>Contrôle d'Accès (Check-In)</h1>
          <p class="muted">Compostage unique des billets à l'entrée (AGENT / ADMIN)</p>
        </div>
      </div>

      <div class="card" style="margin-bottom: 1.5rem;">
        <form (ngSubmit)="scan()" style="display: flex; gap: 0.75rem;">
          <input
            class="input"
            style="font-family: monospace; font-size: 1.05rem;"
            [(ngModel)]="codeBillet"
            name="codeBillet"
            placeholder="Scanner ou saisir le code (ex: TKT-A1B2C3D4E5F6)"
            required
          />
          <button class="btn btn-primary" type="submit" [disabled]="scanning">
            {{ scanning ? 'Vérification...' : 'Composter' }}
          </button>
        </form>

        @if (lastSuccess) {
          <div class="alert alert-success" style="margin-top: 1rem; margin-bottom: 0;">
            ✅ <strong>ENTRÉE AUTORISÉE</strong> — {{ lastTicket?.evenementTitre }} ({{ lastTicket?.categorieNom }}) • {{ lastTicket?.porteurNom }}
          </div>
        }
        @if (lastError) {
          <div class="alert alert-error" style="margin-top: 1rem; margin-bottom: 0;">
            ⛔ <strong>ACCÈS REFUSÉ</strong> — {{ lastError }}
          </div>
        }
      </div>

      @if (history.length > 0) {
        <div class="card">
          <h2 style="font-size: 1.1rem; margin-bottom: 0.75rem;">Historique des scans de la session</h2>
          @for (item of history; track item.time) {
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0; border-bottom: 1px solid var(--border);">
              <div>
                <span style="font-family: monospace; font-weight: 700;">{{ item.code }}</span>
                <span class="muted" style="margin-left: 0.6rem; font-size: 0.85rem;">{{ item.message }}</span>
              </div>
              <span class="badge" [class.badge-valid]="item.ok" [class.badge-cancelled]="!item.ok">
                {{ item.ok ? 'VALIDÉ' : 'REFUSÉ' }}
              </span>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class CheckInComponent {
  codeBillet = '';
  scanning = false;
  lastSuccess = false;
  lastError = '';
  lastTicket: TicketResponse | null = null;
  history: ScanEntry[] = [];

  constructor(private api: ApiService) {}

  scan(): void {
    const code = this.codeBillet.trim();
    if (!code) return;
    this.scanning = true;
    this.lastSuccess = false;
    this.lastError = '';

    this.api.scanTicket(code).subscribe({
      next: (res) => {
        this.scanning = false;
        this.lastSuccess = true;
        this.lastTicket = res.data;
        this.history.unshift({ code, ok: true, message: res.message, time: new Date() });
        this.codeBillet = '';
      },
      error: (err) => {
        this.scanning = false;
        const msg = err.error?.message || 'Billet invalide ou déjà utilisé.';
        this.lastError = msg;
        this.history.unshift({ code, ok: false, message: msg, time: new Date() });
      }
    });
  }
}
