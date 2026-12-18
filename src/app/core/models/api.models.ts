export type Role = 'CLIENT' | 'ORGANISATEUR' | 'AGENT' | 'ADMIN';
export type StatutEvenement = 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED';
export type StatutReservation = 'PENDING_PAYMENT' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
export type StatutPaiement = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
export type StatutBillet = 'VALID' | 'USED' | 'CANCELLED';
export type StatutRemboursement = 'PENDING' | 'APPROVED' | 'REJECTED';
export type TypeReduction = 'PERCENTAGE' | 'FIXED_AMOUNT';

export interface SuccessResponse<T> {
  timestamp: string;
  message: string;
  data: T;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors?: Record<string, string>;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresIn: number;
  userId: number;
  nom: string;
  email: string;
  role: Role;
}

export interface RegisterRequest {
  nom: string;
  email: string;
  motDePasse: string;
  telephone?: string;
  nomOrganisation?: string;
  role: 'CLIENT' | 'ORGANISATEUR';
}

export interface LoginRequest {
  email: string;
  motDePasse: string;
}

export interface CategoryResponse {
  id: number;
  nom: string;
  prixUnitaire: number;
  quantiteTotale: number;
  placesReservees: number;
  placesVendues: number;
  placesDisponibles: number;
  quotaMaxParClient: number;
}

export interface EventResponse {
  id: number;
  titre: string;
  description: string;
  lieu: string;
  dateDebut: string;
  dateFin: string;
  dateOuvertureVente?: string;
  dateClotureVente?: string;
  statut: StatutEvenement;
  capacite: number;
  placesAllouees: number;
  capaciteRestante: number;
  organisateurId: number;
  nomOrganisateur: string;
  categories: CategoryResponse[];
}

export interface CategoryCreateRequest {
  nom: string;
  prixUnitaire: number;
  quantiteTotale: number;
  quotaMaxParClient: number;
}

export interface EventCreateRequest {
  titre: string;
  description?: string;
  lieu: string;
  dateDebut: string;
  dateFin: string;
  dateOuvertureVente?: string;
  dateClotureVente?: string;
  capacite: number;
  organisateurId: number;
  categories: CategoryCreateRequest[];
}

export interface PromoResponse {
  id: number;
  code: string;
  typeReduction: TypeReduction;
  valeurReduction: number;
  dateDebut: string;
  dateFin: string;
  limiteUtilisation?: number;
  nombreUtilisations: number;
  valide: boolean;
}

export interface PromoCreateRequest {
  code: string;
  typeReduction: TypeReduction;
  valeurReduction: number;
  dateDebut: string;
  dateFin: string;
  limiteUtilisation?: number;
  organisateurId: number;
}

export interface ReservationItemRequest {
  categorieId: number;
  quantite: number;
}

export interface ReservationRequest {
  evenementId: number;
  clientId: number;
  lignes: ReservationItemRequest[];
  codePromo?: string;
}

export interface ReservationItemResponse {
  id: number;
  categorieId: number;
  categorieNom: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
}

export interface ReservationResponse {
  id: number;
  reference: string;
  dateCreation: string;
  dateExpiration: string;
  statut: StatutReservation;
  montantTotal: number;
  clientId: number;
  clientNom: string;
  clientEmail: string;
  codePromo?: string;
  lignes: ReservationItemResponse[];
}

export interface PaymentRequest {
  idempotencyKey: string;
  reservationId: number;
  montant: number;
}

export interface PaymentResponse {
  id: number;
  reference: string;
  reservationId: number;
  reservationReference: string;
  montant: number;
  datePaiement: string;
  statut: StatutPaiement;
}

export interface TicketResponse {
  id: number;
  code: string;
  statut: StatutBillet;
  porteurNom: string;
  porteurEmail: string;
  evenementTitre: string;
  categorieNom: string;
  dateEmission: string;
  dateControle?: string;
}

export interface RefundRequest {
  motif: string;
}

export interface RefundResponse {
  id: number;
  paiementId: number;
  montant: number;
  motif: string;
  dateDemande: string;
  statut: StatutRemboursement;
}
