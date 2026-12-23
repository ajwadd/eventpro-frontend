import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import {
  CategoryCreateRequest,
  EventResponse,
  TypeReduction
} from '../../core/models/api.models';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h1>Espace Organisateur</h1>
          <p class="muted">Créez vos événements, publiez-les, suivez les ventes et gérez vos codes promo</p>
        </div>
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }
      @if (success) {
        <div class="alert alert-success">{{ success }}</div>
      }

      <div class="grid-2" style="margin-bottom: 1.5rem;">
        <!-- Create Event -->
        <div class="card">
          <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">➕ Créer un événement</h2>
          <form (ngSubmit)="createEvent()">
            <div class="form-group">
              <label>Titre</label>
              <input class="input" [(ngModel)]="titre" name="titre" required placeholder="Festival Jazz 2027" />
            </div>
            <div class="form-group">
              <label>Description</label>
              <textarea rows="2" [(ngModel)]="description" name="description" placeholder="Description..."></textarea>
            </div>
            <div class="form-group">
              <label>Lieu</label>
              <input class="input" [(ngModel)]="lieu" name="lieu" required placeholder="Casablanca, Maroc" />
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label>Date début</label>
                <input class="input" type="datetime-local" [(ngModel)]="dateDebut" name="dateDebut" required />
              </div>
              <div class="form-group">
                <label>Date fin</label>
                <input class="input" type="datetime-local" [(ngModel)]="dateFin" name="dateFin" required />
              </div>
            </div>
            <div class="form-group">
              <label>Capacité globale</label>
              <input class="input" type="number" [(ngModel)]="capacite" name="capacite" min="1" required />
            </div>

            <div class="divider"></div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
              <strong style="font-size: 0.92rem;">Catégories de billets</strong>
              <button type="button" class="btn btn-secondary" style="padding: 0.35rem 0.7rem;" (click)="addCategory()">+ Catégorie</button>
            </div>

            @for (cat of categories; track $index) {
              <div style="background: var(--surface-2); padding: 0.75rem; border-radius: 8px; margin-bottom: 0.6rem; border: 1px solid var(--border);">
                <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr; gap: 0.4rem;">
                  <input class="input" [(ngModel)]="cat.nom" [name]="'catNom'+$index" placeholder="Nom (VIP)" required />
                  <input class="input" type="number" [(ngModel)]="cat.prixUnitaire" [name]="'catPrix'+$index" placeholder="MAD" required />
                  <input class="input" type="number" [(ngModel)]="cat.quantiteTotale" [name]="'catQty'+$index" placeholder="Qté" required />
                  <input class="input" type="number" [(ngModel)]="cat.quotaMaxParClient" [name]="'catQuota'+$index" placeholder="Max" required />
                </div>
              </div>
            }

            <button class="btn btn-primary" type="submit" style="width: 100%; margin-top: 0.5rem;">Créer l'événement (DRAFT)</button>
          </form>
        </div>

        <!-- Create Promo + Quick Actions -->
        <div style="display: flex; flex-direction: column; gap: 1.25rem;">
          <div class="card">
            <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">🏷️ Créer un code promo</h2>
            <form (ngSubmit)="createPromo()">
              <div class="grid-2">
                <div class="form-group">
                  <label>Code</label>
                  <input class="input" [(ngModel)]="promoCode" name="promoCode" required placeholder="SUMMER25" />
                </div>
                <div class="form-group">
                  <label>Type</label>
                  <select [(ngModel)]="promoType" name="promoType">
                    <option value="PERCENTAGE">Pourcentage (%)</option>
                    <option value="FIXED_AMOUNT">Montant fixe (MAD)</option>
                  </select>
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label>Valeur</label>
                  <input class="input" type="number" [(ngModel)]="promoValue" name="promoValue" min="1" required />
                </div>
                <div class="form-group">
                  <label>Limite d'utilisation</label>
                  <input class="input" type="number" [(ngModel)]="promoLimit" name="promoLimit" min="1" />
                </div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label>Début</label>
                  <input class="input" type="datetime-local" [(ngModel)]="promoStart" name="promoStart" required />
                </div>
                <div class="form-group">
                  <label>Fin</label>
                  <input class="input" type="datetime-local" [(ngModel)]="promoEnd" name="promoEnd" required />
                </div>
              </div>
              <button class="btn btn-primary" type="submit" style="width: 100%;">Créer le code promo</button>
            </form>
          </div>

          <div class="card">
            <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">📊 Actions & Statistiques par ID d'événement</h2>
            <div style="display: flex; gap: 0.5rem; margin-bottom: 0.9rem;">
              <input class="input" type="number" [(ngModel)]="manageEventId" placeholder="ID événement (ex: 1)" />
              <button class="btn btn-success" (click)="publishEvent()">Publier</button>
              <button class="btn btn-secondary" (click)="loadSales()">Stats</button>
              <button class="btn btn-danger" (click)="cancelEvent()">Annuler</button>
            </div>

            @if (salesStats) {
              <pre style="background: var(--surface-2); padding: 0.9rem; border-radius: 8px; overflow: auto; font-size: 0.85rem; color: #a5b4fc;">{{ salesStats | json }}</pre>
            }
          </div>
        </div>
      </div>

      <!-- Published Events List -->
      <div class="card">
        <h2 style="font-size: 1.2rem; margin-bottom: 1rem;">Événements publiés</h2>
        @for (ev of events; track ev.id) {
          <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 0; border-bottom: 1px solid var(--border); flex-wrap: wrap; gap: 0.5rem;">
            <div>
              <strong>#{{ ev.id }} — {{ ev.titre }}</strong>
              <span class="muted" style="margin-left: 0.6rem; font-size: 0.85rem;">{{ ev.lieu }} • {{ ev.dateDebut | date:'dd/MM/yyyy' }}</span>
            </div>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <span class="badge badge-{{ ev.statut.toLowerCase() }}">{{ ev.statut }}</span>
              <button class="btn btn-secondary" style="padding: 0.35rem 0.7rem;" (click)="manageEventId = ev.id; loadSales()">Stats</button>
              <button class="btn btn-danger" style="padding: 0.35rem 0.7rem;" (click)="manageEventId = ev.id; cancelEvent()">Annuler</button>
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class OrganizerDashboardComponent implements OnInit {
  events: EventResponse[] = [];
  error = '';
  success = '';

  // Event form
  titre = '';
  description = '';
  lieu = '';
  dateDebut = '';
  dateFin = '';
  capacite = 200;
  categories: CategoryCreateRequest[] = [
    { nom: 'VIP', prixUnitaire: 800, quantiteTotale: 50, quotaMaxParClient: 4 },
    { nom: 'Standard', prixUnitaire: 250, quantiteTotale: 150, quotaMaxParClient: 10 }
  ];

  // Promo form
  promoCode = '';
  promoType: TypeReduction = 'PERCENTAGE';
  promoValue = 15;
  promoLimit = 100;
  promoStart = '';
  promoEnd = '';

  // Manage
  manageEventId?: number;
  salesStats: Record<string, unknown> | null = null;

  constructor(private api: ApiService, private auth: AuthService) {}

  ngOnInit(): void {
    this.loadEvents();
  }

  loadEvents(): void {
    this.api.getPublishedEvents().subscribe({
      next: (res) => (this.events = res.data || [])
    });
  }

  addCategory(): void {
    this.categories.push({ nom: '', prixUnitaire: 100, quantiteTotale: 50, quotaMaxParClient: 5 });
  }

  createEvent(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    this.error = '';
    this.success = '';
    this.api.createEvent({
      titre: this.titre,
      description: this.description,
      lieu: this.lieu,
      dateDebut: this.toIso(this.dateDebut),
      dateFin: this.toIso(this.dateFin),
      capacite: this.capacite,
      organisateurId: user.userId,
      categories: this.categories
    }).subscribe({
      next: (res) => {
        this.manageEventId = res.data.id;
        this.success = `Événement #${res.data.id} créé en brouillon (DRAFT). Cliquez sur Publier pour le rendre visible.`;
      },
      error: (err) => (this.error = err.error?.message || 'Erreur lors de la création.')
    });
  }

  createPromo(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    this.error = '';
    this.success = '';
    this.api.createPromo({
      code: this.promoCode.trim().toUpperCase(),
      typeReduction: this.promoType,
      valeurReduction: this.promoValue,
      dateDebut: this.toIso(this.promoStart),
      dateFin: this.toIso(this.promoEnd),
      limiteUtilisation: this.promoLimit,
      organisateurId: user.userId
    }).subscribe({
      next: (res) => (this.success = `Code promo ${res.data.code} créé avec succès !`),
      error: (err) => (this.error = err.error?.message || 'Erreur création promo.')
    });
  }

  publishEvent(): void {
    if (!this.manageEventId) return;
    this.error = '';
    this.api.publishEvent(this.manageEventId).subscribe({
      next: (res) => {
        this.success = res.message;
        this.loadEvents();
      },
      error: (err) => (this.error = err.error?.message || 'Impossible de publier.')
    });
  }

  cancelEvent(): void {
    if (!this.manageEventId) return;
    this.error = '';
    this.api.cancelEvent(this.manageEventId).subscribe({
      next: (res) => {
        this.success = res.message;
        this.loadEvents();
      },
      error: (err) => (this.error = err.error?.message || 'Impossible d\'annuler.')
    });
  }

  loadSales(): void {
    if (!this.manageEventId) return;
    this.error = '';
    this.api.getEventSales(this.manageEventId).subscribe({
      next: (res) => (this.salesStats = res.data),
      error: (err) => (this.error = err.error?.message || 'Statistiques indisponibles.')
    });
  }

  private toIso(dt: string): string {
    return dt && dt.length === 16 ? `${dt}:00` : dt;
  }
}
