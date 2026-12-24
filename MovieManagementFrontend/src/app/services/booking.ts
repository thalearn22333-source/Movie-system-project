import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking } from '../models/booking';
import { BookingRequest } from '../models/booking-request';
@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private apiUrl = `${environment.apiUrl}/bookings`;
  createBooking(request: BookingRequest): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }

  constructor(private http: HttpClient) {}

  getBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(this.apiUrl);
  }
  cancelBooking(id: number): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}/cancel`, {}, { responseType: 'text' });
  }
}
