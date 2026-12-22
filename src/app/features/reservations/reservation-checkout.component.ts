import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import {
  PaymentResponse,
  RefundResponse,
  ReservationResponse,
  TicketResponse
} from '../../core/models/api.models';

@Component({
  selector: 'app-reservation-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h1>Réservations, Paiement & Remboursement</h1>
          <p class="muted">Finalisez votre paiement dans les 10 minutes ou consultez une réservation</p>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <input class="input" style="width: 240px;" [(ngModel)]="lookupInput" placeholder="ID ou Référence (RES-...)" />
          <button class="btn btn-secondary" (click)="lookupReservation()">Rechercher</button>
        </div>
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }
      @if (success) {
        <div class="alert alert-success">{{ success }}</div>
      }

      @if (reservation) {
        <div class="grid-2">
          <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
              <div>
                <div class="muted" style="font-size: 0.8rem;">Référence #{{ reservation.id }}</div>
                <h2 style="font-size: 1.25rem;">{{ reservation.reference }}</h2>
              </div>
              <span class="badge badge-{{ reservation.statut.toLowerCase() }}">{{ reservation.statut }}</span>
            </div>

            @if (reservation.statut === 'PENDING_PAYMENT') {
              <div style="background: rgba(245,158,11,0.12); border: 1px solid rgba(245,158,11,0.35); border-radius: 8px; padding: 0.85rem; margin-bottom: 1rem;">
                ⏳ Temps restant avant expiration : <strong>{{ countdownText }}</strong>
              </div>
            }

            <div class="muted" style="font-size: 0.88rem; margin-bottom: 1rem;">
              Client : {{ reservation.clientNom }} ({{ reservation.clientEmail }})
              @if (reservation.codePromo) {
                <span> • Promo : <strong>{{ reservation.codePromo }}</strong></span>
              }
            </div>

            @for (l of reservation.lignes; track l.id) {
              <div style="display: flex; justify-content: space-between; padding: 0.55rem 0; border-bottom: 1px solid var(--border);">
                <span>{{ l.categorieNom }} × {{ l.quantite }}</span>
                <strong>{{ l.sousTotal | number:'1.2-2' }} MAD</strong>
              </div>
            }

            <div style="display: flex; justify-content: space-between; margin-top: 1rem; font-size: 1.2rem; font-weight: 800;">
              <span>Total à payer</span>
              <span style="color: #fbbf24;">{{ reservation.montantTotal | number:'1.2-2' }} MAD</span>
            </div>

            @if (reservation.statut === 'PENDING_PAYMENT') {
              <div style="display: flex; gap: 0.75rem; margin-top: 1.5rem;">
                <button class="btn btn-success" style="flex: 1;" (click)="pay()" [disabled]="paying">
                  {{ paying ? 'Validation...' : 'Payer maintenant (Idempotent)' }}
                </button>
                <button class="btn btn-danger" (click)="cancel()">Annuler</button>
              </div>
            }
          </div>

          <div class="card">
            <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">Paiement & Remboursement (Règle 48h)</h2>

            @if (payment) {
              <div style="background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; padding: 1rem; margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between;">
                  <strong>Paiement #{{ payment.id }}</strong>
                  <span class="badge badge-{{ payment.statut.toLowerCase() }}">{{ payment.statut }}</span>
                </div>
                <div class="muted" style="font-size: 0.85rem; margin-top: 0.4rem;">
                  Réf : {{ payment.reference }}<br />
                  Montant : {{ payment.montant | number:'1.2-2' }} MAD
                </div>
              </div>

              @if (payment.statut === 'SUCCESS' && !refund) {
                <div class="form-group">
                  <label>Demander un remboursement (≥ 48h avant l'événement = 100 %)</label>
                  <textarea rows="2" [(ngModel)]="refundMotif" placeholder="Motif du remboursement..."></textarea>
                </div>
                <button class="btn btn-danger" (click)="requestRefund()" [disabled]="!refundMotif.trim()">
                  Demander le remboursement
                </button>
              }
            } @else {
              <p class="muted" style="font-size: 0.9rem;">
                Aucun paiement enregistré pour cette session. Vous pouvez aussi rechercher un paiement par sa référence :
              </p>
              <div style="display: flex; gap: 0.5rem; margin-top: 0.75rem;">
                <input class="input" [(ngModel)]="paymentRefLookup" placeholder="Référence paiement (UUID)" />
                <button class="btn btn-secondary" (click)="lookupPayment()">Voir</button>
              </div>
            }

            @if (refund) {
              <div class="alert alert-success" style="margin-top: 1rem;">
                Remboursement #{{ refund.id }} ({{ refund.statut }}) — {{ refund.montant | number:'1.2-2' }} MAD
              </div>
            }

            @if (tickets.length > 0) {
              <div class="divider"></div>
              <h3 style="font-size: 1.05rem; margin-bottom: 0.75rem;">🎟️ Billets générés ({{ tickets.length }})</h3>
              @for (t of tickets; track t.id) {
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.65rem; background: var(--surface-2); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 0.5rem;">
                  <div>
                    <div style="font-family: monospace; font-weight: 700; color: #a5b4fc;">{{ t.code }}</div>
                    <div class="muted" style="font-size: 0.8rem;">{{ t.categorieNom }} • {{ t.evenementTitre }}</div>
                  </div>
                  <span class="badge badge-{{ t.statut.toLowerCase() }}">{{ t.statut }}</span>
                </div>
              }
            }
          </div>
        </div>
      }
    </div>
  `
})
export class ReservationCheckoutComponent implements OnInit, OnDestroy {
  lookupInput = '';
  paymentRefLookup = '';
  reservation: ReservationResponse | null = null;
  payment: PaymentResponse | null = null;
  refund: RefundResponse | null = null;
  tickets: TicketResponse[] = [];
  refundMotif = '';
  countdownText = '';
  paying = false;
  error = '';
  success = '';
  private idempotencyKey = '';
  private timer?: ReturnType<typeof setInterval>;

  constructor(private route: ActivatedRoute, private api: ApiService) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.loadReservationById(Number(idParam));
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  lookupReservation(): void {
    const val = this.lookupInput.trim();
    if (!val) return;
    this.error = '';
    this.success = '';
    if (/^\d+$/.test(val)) {
      this.loadReservationById(Number(val));
    } else {
      this.api.getReservationByRef(val).subscribe({
        next: (res) => this.setReservation(res.data),
        error: (err) => (this.error = err.error?.message || 'Réservation introuvable.')
      });
    }
  }

  private loadReservationById(id: number): void {
    this.api.getReservationById(id).subscribe({
      next: (res) => this.setReservation(res.data),
      error: (err) => (this.error = err.error?.message || 'Réservation introuvable.')
    });
  }

  private setReservation(res: ReservationResponse): void {
    this.reservation = res;
    this.idempotencyKey = crypto.randomUUID();
    this.startCountdown();
    if (res.statut === 'CONFIRMED') {
      this.loadTickets(res.id);
    }
  }

  private startCountdown(): void {
    if (this.timer) clearInterval(this.timer);
    const update = () => {
      if (!this.reservation) return;
      const diff = new Date(this.reservation.dateExpiration).getTime() - Date.now();
      if (diff <= 0) {
        this.countdownText = 'Expirée';
        return;
      }
      const m = Math.floor(diff / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      this.countdownText = `${m}m ${s.toString().padStart(2, '0')}s`;
    };
    update();
    this.timer = setInterval(update, 1000);
  }

  pay(): void {
    if (!this.reservation) return;
    this.error = '';
    this.success = '';
    this.paying = true;
    this.api.processPayment({
      idempotencyKey: this.idempotencyKey,
      reservationId: this.reservation.id,
      montant: this.reservation.montantTotal
    }).subscribe({
      next: (res) => {
        this.paying = false;
        this.payment = res.data;
        this.success = res.message;
        this.loadReservationById(this.reservation!.id);
        this.loadTickets(this.reservation!.id);
      },
      error: (err) => {
        this.paying = false;
        this.error = err.error?.message || 'Échec du paiement.';
      }
    });
  }

  cancel(): void {
    if (!this.reservation) return;
    this.error = '';
    this.api.cancelReservation(this.reservation.id).subscribe({
      next: (res) => {
        this.success = res.message;
        this.loadReservationById(this.reservation!.id);
      },
      error: (err) => (this.error = err.error?.message || 'Annulation impossible.')
    });
  }

  lookupPayment(): void {
    if (!this.paymentRefLookup.trim()) return;
    this.error = '';
    this.api.getPaymentByRef(this.paymentRefLookup.trim()).subscribe({
      next: (res) => (this.payment = res.data),
      error: (err) => (this.error = err.error?.message || 'Paiement introuvable.')
    });
  }

  requestRefund(): void {
    if (!this.payment) return;
    this.error = '';
    this.api.requestRefund(this.payment.id, { motif: this.refundMotif }).subscribe({
      next: (res) => {
        this.refund = res.data;
        this.success = res.message;
        if (this.reservation) this.loadTickets(this.reservation.id);
      },
      error: (err) => (this.error = err.error?.message || 'Remboursement refusé.')
    });
  }

  private loadTickets(reservationId: number): void {
    this.api.getTicketsByReservation(reservationId).subscribe({
      next: (res) => (this.tickets = res.data || [])
    });
  }
}
