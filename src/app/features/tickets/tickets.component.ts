import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { TicketResponse } from '../../core/models/api.models';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h1>Mes Billets Électroniques</h1>
          <p class="muted">Consultez vos billets par ID de réservation ou par code unique (TKT-...)</p>
        </div>
      </div>

      <div class="card" style="margin-bottom: 1.5rem;">
        <div class="grid-2">
          <div style="display: flex; gap: 0.5rem;">
            <input class="input" type="number" [(ngModel)]="reservationId" placeholder="ID de réservation (ex: 1)" />
            <button class="btn btn-primary" (click)="searchByReservation()">Par réservation</button>
          </div>
          <div style="display: flex; gap: 0.5rem;">
            <input class="input" type="text" [(ngModel)]="ticketCode" placeholder="Code billet (ex: TKT-XXXX...)" />
            <button class="btn btn-secondary" (click)="searchByCode()">Par code</button>
          </div>
        </div>
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (tickets.length > 0) {
        <div class="grid-2">
          @for (t of tickets; track t.id) {
            <div class="card" style="border-left: 4px solid #6366f1;">
              <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.75rem;">
                <div>
                  <div class="muted" style="font-size: 0.78rem;">{{ t.categorieNom }}</div>
                  <h2 style="font-size: 1.2rem;">{{ t.evenementTitre }}</h2>
                </div>
                <span class="badge badge-{{ t.statut.toLowerCase() }}">{{ t.statut }}</span>
              </div>

              <div style="background: var(--surface-2); border: 1px dashed var(--border); border-radius: 8px; padding: 0.85rem; text-align: center; margin: 1rem 0;">
                <div class="muted" style="font-size: 0.75rem;">CODE UNIQUE D'ENTRÉE</div>
                <div style="font-family: monospace; font-size: 1.35rem; font-weight: 800; letter-spacing: 0.08em; color: #a5b4fc;">
                  {{ t.code }}
                </div>
              </div>

              <div class="muted" style="font-size: 0.84rem;">
                Porteur : <strong>{{ t.porteurNom }}</strong> ({{ t.porteurEmail }})<br />
                Émis le : {{ t.dateEmission | date:'dd/MM/yyyy HH:mm' }}
                @if (t.dateControle) {
                  <span> • Composté le : {{ t.dateControle | date:'dd/MM/yyyy HH:mm' }}</span>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class TicketsComponent {
  reservationId?: number;
  ticketCode = '';
  tickets: TicketResponse[] = [];
  error = '';

  constructor(private api: ApiService) {}

  searchByReservation(): void {
    if (!this.reservationId) return;
    this.error = '';
    this.api.getTicketsByReservation(this.reservationId).subscribe({
      next: (res) => {
        this.tickets = res.data || [];
        if (this.tickets.length === 0) this.error = 'Aucun billet trouvé pour cette réservation.';
      },
      error: (err) => (this.error = err.error?.message || 'Erreur lors de la recherche.')
    });
  }

  searchByCode(): void {
    if (!this.ticketCode.trim()) return;
    this.error = '';
    this.api.getTicketByCode(this.ticketCode.trim()).subscribe({
      next: (res) => (this.tickets = [res.data]),
      error: (err) => {
        this.tickets = [];
        this.error = err.error?.message || 'Billet introuvable.';
      }
    });
  }
}
