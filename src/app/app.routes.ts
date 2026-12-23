import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { EventListComponent } from './features/events/event-list.component';
import { EventDetailComponent } from './features/events/event-detail.component';
import { ReservationCheckoutComponent } from './features/reservations/reservation-checkout.component';
import { TicketsComponent } from './features/tickets/tickets.component';
import { CheckInComponent } from './features/checkin/check-in.component';
import { OrganizerDashboardComponent } from './features/organizer/organizer-dashboard.component';

export const routes: Routes = [
  { path: '', redirectTo: 'events', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'events', component: EventListComponent },
  { path: 'events/:id', component: EventDetailComponent },
  {
    path: 'reservations',
    component: ReservationCheckoutComponent,
    canActivate: [roleGuard('CLIENT', 'ADMIN')]
  },
  {
    path: 'reservations/:id',
    component: ReservationCheckoutComponent,
    canActivate: [roleGuard('CLIENT', 'ADMIN')]
  },
  {
    path: 'tickets',
    component: TicketsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'check-in',
    component: CheckInComponent,
    canActivate: [roleGuard('AGENT', 'ADMIN')]
  },
  {
    path: 'organizer',
    component: OrganizerDashboardComponent,
    canActivate: [roleGuard('ORGANISATEUR', 'ADMIN')]
  },
  { path: '**', redirectTo: 'events' }
];
