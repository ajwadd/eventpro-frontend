import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { EventResponse, PromoResponse } from '../../core/models/api.models';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <a routerLink="/events" class="muted" style="display: inline-block; margin-bottom: 1rem;">← Retour au catalogue</a>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (loading) {
        <p class="muted">Chargement...</p>
      } @else if (event) {
        <div class="card" style="margin-bottom: 1.5rem;">
          <div style="display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 1rem;">
            <div>
              <span class="badge badge-{{ event.statut.toLowerCase() }}">{{ event.statut }}</span>
              <h1 style="font-size: 2rem; margin-top: 0.5rem;">{{ event.titre }}</h1>
              <p class="muted" style="margin-top: 0.35rem;">
                📍 {{ event.lieu }} • 🗓️ {{ event.dateDebut | date:'dd/MM/yyyy HH:mm' }} → {{ event.dateFin | date:'dd/MM/yyyy HH:mm' }}
              </p>
              <p style="margin-top: 1rem; color: #cbd5e1;">{{ event.description }}</p>
            </div>
            <div style="text-align: right;">
              <div class="muted" style="font-size: 0.8rem;">Organisateur</div>
              <div style="font-weight: 700;">{{ event.nomOrganisateur }}</div>
              <div class="muted" style="font-size: 0.85rem; margin-top: 0.5rem;">Capacité totale : {{ event.capacite }} places</div>
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">Catégories de billets</h2>
            @for (cat of event.categories; track cat.id) {
              <div style="border: 1px solid var(--border); border-radius: 10px; padding: 1rem; margin-bottom: 0.9rem; background: var(--surface-2);">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <div style="font-weight: 700; font-size: 1.05rem;">{{ cat.nom }}</div>
                    <div class="muted" style="font-size: 0.83rem;">
                      Disponibles : <strong>{{ cat.placesDisponibles }}</strong> / {{ cat.quantiteTotale }} • Max {{ cat.quotaMaxParClient }}/client
                    </div>
                  </div>
                  <div style="text-align: right;">
                    <div style="font-weight: 800; color: #fbbf24; font-size: 1.1rem;">{{ cat.prixUnitaire | number:'1.2-2' }} MAD</div>
                    <input
                      type="number"
                      class="input"
                      style="width: 82px; margin-top: 0.4rem; text-align: center;"
                      min="0"
                      [max]="Math.min(cat.quotaMaxParClient, cat.placesDisponibles)"
                      [(ngModel)]="quantities[cat.id]"
                    />
                  </div>
                </div>
              </div>
            }
          </div>

          <div class="card" style="height: fit-content;">
            <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">Récapitulatif & Réservation</h2>

            <div class="form-group">
              <label>Code promotionnel (optionnel)</label>
              <div style="display: flex; gap: 0.5rem;">
                <input class="input" type="text" [(ngModel)]="promoCode" placeholder="Ex: SUMMER20" />
                <button class="btn btn-secondary" type="button" (click)="checkPromo()" [disabled]="!promoCode.trim() || !auth.isAuthenticated()">
                  Vérifier
                </button>
              </div>
              @if (promoInfo) {
                <small style="color: #34d399;">
                  ✓ Code valide : -{{ promoInfo.valeurReduction }}{{ promoInfo.typeReduction === 'PERCENTAGE' ? '%' : ' MAD' }}
                </small>
              }
              @if (promoError) {
                <small style="color: #f87171;">{{ promoError }}</small>
              }
            </div>

            <div class="divider"></div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 1rem; font-size: 1.15rem; font-weight: 700;">
              <span>Total estimé</span>
              <span style="color: #fbbf24;">{{ estimatedTotal | number:'1.2-2' }} MAD</span>
            </div>

            @if (!auth.isAuthenticated()) {
              <a routerLink="/login" class="btn btn-primary" style="width: 100%;">Connectez-vous pour réserver</a>
            } @else if (!auth.hasRole('CLIENT', 'ADMIN')) {
              <div class="alert alert-error">Seuls les comptes CLIENT peuvent effectuer une réservation.</div>
            } @else {
              <button
                class="btn btn-primary"
                style="width: 100%;"
                (click)="reserve()"
                [disabled]="submitting || selectedCount === 0"
              >
                {{ submitting ? 'Verrouillage des places...' : 'Réserver (blocage 10 min)' }}
              </button>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class EventDetailComponent implements OnInit {
  Math = Math;
  event: EventResponse | null = null;
  quantities: Record<number, number> = {};
  promoCode = '';
  promoInfo: PromoResponse | null = null;
  promoError = '';
  loading = true;
  submitting = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getEventById(id).subscribe({
      next: (res) => {
        this.event = res.data;
        for (const c of this.event.categories || []) {
          this.quantities[c.id] = 0;
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Événement introuvable.';
        this.loading = false;
      }
    });
  }

  get selectedCount(): number {
    return Object.values(this.quantities).reduce((sum, q) => sum + (q || 0), 0);
  }

  get estimatedTotal(): number {
    if (!this.event) return 0;
    let total = this.event.categories.reduce(
      (sum, c) => sum + c.prixUnitaire * (this.quantities[c.id] || 0),
      0
    );
    if (this.promoInfo?.valide) {
      if (this.promoInfo.typeReduction === 'PERCENTAGE') {
        total = total * (1 - this.promoInfo.valeurReduction / 100);
      } else {
        total = Math.max(0, total - this.promoInfo.valeurReduction);
      }
    }
    return total;
  }

  checkPromo(): void {
    this.promoInfo = null;
    this.promoError = '';
    this.api.getPromoByCode(this.promoCode.trim()).subscribe({
      next: (res) => (this.promoInfo = res.data),
      error: (err) => (this.promoError = err.error?.message || 'Code promo invalide.')
    });
  }

  reserve(): void {
    const user = this.auth.currentUser();
    if (!this.event || !user) return;
    const lignes = Object.entries(this.quantities)
      .filter(([, q]) => q > 0)
      .map(([categorieId, quantite]) => ({ categorieId: Number(categorieId), quantite }));

    this.error = '';
    this.submitting = true;
    this.api.createReservation({
      evenementId: this.event.id,
      clientId: user.userId,
      lignes,
      codePromo: this.promoCode.trim() || undefined
    }).subscribe({
      next: (res) => {
        this.submitting = false;
        this.router.navigate(['/reservations', res.data.id]);
      },
      error: (err) => {
        this.submitting = false;
        this.error = err.error?.message || 'Erreur lors de la réservation.';
      }
    });
  }
}
