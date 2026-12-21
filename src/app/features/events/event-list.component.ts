import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { EventResponse } from '../../core/models/api.models';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <div class="page-header">
        <div>
          <h1>Catalogue des Événements</h1>
          <p class="muted">Découvrez et réservez vos places en toute sécurité</p>
        </div>
        <input
          class="input"
          style="max-width: 300px;"
          type="text"
          [(ngModel)]="search"
          placeholder="Rechercher par titre ou lieu..."
        />
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (loading) {
        <p class="muted">Chargement des événements...</p>
      } @else if (filteredEvents.length === 0) {
        <div class="card" style="text-align: center; padding: 3rem;">
          <p class="muted">Aucun événement publié trouvé.</p>
        </div>
      } @else {
        <div class="grid-3">
          @for (ev of filteredEvents; track ev.id) {
            <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; gap: 1rem;">
              <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem;">
                  <span class="badge badge-{{ ev.statut.toLowerCase() }}">{{ ev.statut }}</span>
                  <span class="muted" style="font-size: 0.82rem;">{{ ev.dateDebut | date:'dd MMM yyyy • HH:mm' }}</span>
                </div>
                <h2 style="font-size: 1.25rem; margin-bottom: 0.4rem;">{{ ev.titre }}</h2>
                <p class="muted" style="font-size: 0.88rem; margin-bottom: 0.75rem;">📍 {{ ev.lieu }}</p>
                <p style="font-size: 0.9rem; color: #cbd5e1;">{{ ev.description }}</p>
              </div>

              <div>
                <div class="divider"></div>
                <div style="display: flex; justify-content: space-between; align-items: center;">
                  <div>
                    <div class="muted" style="font-size: 0.75rem;">À partir de</div>
                    <div style="font-size: 1.15rem; font-weight: 800; color: #fbbf24;">
                      {{ minPrice(ev) | number:'1.2-2' }} MAD
                    </div>
                  </div>
                  <a [routerLink]="['/events', ev.id]" class="btn btn-primary">Voir & Réserver</a>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `
})
export class EventListComponent implements OnInit {
  events: EventResponse[] = [];
  search = '';
  loading = true;
  error = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getPublishedEvents().subscribe({
      next: (res) => {
        this.events = res.data || [];
        this.loading = false;
      },
      error: (err) => {
        this.error = err.error?.message || 'Impossible de charger les événements.';
        this.loading = false;
      }
    });
  }

  get filteredEvents(): EventResponse[] {
    const q = this.search.trim().toLowerCase();
    if (!q) return this.events;
    return this.events.filter(
      (e) => e.titre.toLowerCase().includes(q) || e.lieu.toLowerCase().includes(q)
    );
  }

  minPrice(ev: EventResponse): number {
    if (!ev.categories?.length) return 0;
    return Math.min(...ev.categories.map((c) => c.prixUnitaire));
  }
}
