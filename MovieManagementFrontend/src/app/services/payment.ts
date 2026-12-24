import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Payment } from '../models/payment';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private apiUrl = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  createPayment(request: { bookingId: number; paymentMethod: string }): Observable<Payment> {
    return this.http.post<Payment>(this.apiUrl, request);
  }

  getPayments(): Observable<Payment[]> {
    return this.http.get<Payment[]>(this.apiUrl);
  }
  confirmPayment(id: number): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}/confirm`, {}, { responseType: 'text' });
  }
}
