import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  EventCreateRequest,
  EventResponse,
  PaymentRequest,
  PaymentResponse,
  PromoCreateRequest,
  PromoResponse,
  RefundRequest,
  RefundResponse,
  ReservationRequest,
  ReservationResponse,
  SuccessResponse,
  TicketResponse
} from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Events
  getPublishedEvents(): Observable<SuccessResponse<EventResponse[]>> {
    return this.http.get<SuccessResponse<EventResponse[]>>(`${this.base}/events`);
  }

  getEventById(id: number): Observable<SuccessResponse<EventResponse>> {
    return this.http.get<SuccessResponse<EventResponse>>(`${this.base}/events/${id}`);
  }

  createEvent(payload: EventCreateRequest): Observable<SuccessResponse<EventResponse>> {
    return this.http.post<SuccessResponse<EventResponse>>(`${this.base}/events`, payload);
  }

  publishEvent(id: number): Observable<SuccessResponse<EventResponse>> {
    return this.http.put<SuccessResponse<EventResponse>>(`${this.base}/events/${id}/publish`, {});
  }

  cancelEvent(id: number): Observable<SuccessResponse<EventResponse>> {
    return this.http.put<SuccessResponse<EventResponse>>(`${this.base}/events/${id}/cancel`, {});
  }

  getEventSales(id: number): Observable<SuccessResponse<Record<string, unknown>>> {
    return this.http.get<SuccessResponse<Record<string, unknown>>>(`${this.base}/events/${id}/sales`);
  }

  // Promotions
  createPromo(payload: PromoCreateRequest): Observable<SuccessResponse<PromoResponse>> {
    return this.http.post<SuccessResponse<PromoResponse>>(`${this.base}/promotions`, payload);
  }

  getPromoByCode(code: string): Observable<SuccessResponse<PromoResponse>> {
    return this.http.get<SuccessResponse<PromoResponse>>(`${this.base}/promotions/${encodeURIComponent(code)}`);
  }

  // Reservations
  createReservation(payload: ReservationRequest): Observable<SuccessResponse<ReservationResponse>> {
    return this.http.post<SuccessResponse<ReservationResponse>>(`${this.base}/reservations`, payload);
  }

  getReservationById(id: number): Observable<SuccessResponse<ReservationResponse>> {
    return this.http.get<SuccessResponse<ReservationResponse>>(`${this.base}/reservations/${id}`);
  }

  getReservationByRef(ref: string): Observable<SuccessResponse<ReservationResponse>> {
    return this.http.get<SuccessResponse<ReservationResponse>>(`${this.base}/reservations/ref/${encodeURIComponent(ref)}`);
  }

  cancelReservation(id: number): Observable<SuccessResponse<void>> {
    return this.http.delete<SuccessResponse<void>>(`${this.base}/reservations/${id}`);
  }

  // Payments
  processPayment(payload: PaymentRequest): Observable<SuccessResponse<PaymentResponse>> {
    return this.http.post<SuccessResponse<PaymentResponse>>(`${this.base}/payments`, payload);
  }

  getPaymentByRef(ref: string): Observable<SuccessResponse<PaymentResponse>> {
    return this.http.get<SuccessResponse<PaymentResponse>>(`${this.base}/payments/ref/${encodeURIComponent(ref)}`);
  }

  // Tickets & Check-In
  getTicketsByReservation(reservationId: number): Observable<SuccessResponse<TicketResponse[]>> {
    return this.http.get<SuccessResponse<TicketResponse[]>>(`${this.base}/tickets/reservation/${reservationId}`);
  }

  getTicketByCode(code: string): Observable<SuccessResponse<TicketResponse>> {
    return this.http.get<SuccessResponse<TicketResponse>>(`${this.base}/tickets/code/${encodeURIComponent(code)}`);
  }

  scanTicket(codeBillet: string): Observable<SuccessResponse<TicketResponse>> {
    return this.http.post<SuccessResponse<TicketResponse>>(`${this.base}/check-in`, { codeBillet });
  }

  // Refunds
  requestRefund(paiementId: number, payload: RefundRequest): Observable<SuccessResponse<RefundResponse>> {
    return this.http.post<SuccessResponse<RefundResponse>>(`${this.base}/refunds/payments/${paiementId}`, payload);
  }
}
