import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AdminReportsService {
  private apiUrl = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  // Revenue Report
  getRevenueReport(year?: number, month?: number): Observable<any[]> {
    let params = new HttpParams();

    if (year) params = params.set('year', year);
    if (month) params = params.set('month', month);

    return this.http.get<any[]>(`${this.apiUrl}/revenue-report`, { params });
  }

  // Booking Report
  getBookingReport(year?: number, month?: number, status?: string): Observable<any[]> {
    let params = new HttpParams();

    if (year) params = params.set('year', year);
    if (month) params = params.set('month', month);
    if (status) params = params.set('status', status);

    return this.http.get<any[]>(`${this.apiUrl}/booking-report`, { params });
  }

  // Movie Popularity Report
  getMoviePopularityReport(year?: number, month?: number): Observable<any[]> {
    let params = new HttpParams();

    if (year) params = params.set('year', year);
    if (month) params = params.set('month', month);

    return this.http.get<any[]>(`${this.apiUrl}/movie-popularity-report`, { params });
  }

  // Payment Report
  getPaymentReport(year?: number, month?: number, paymentStatus?: string): Observable<any[]> {
    let params = new HttpParams();

    if (year) params = params.set('year', year);
    if (month) params = params.set('month', month);
    if (paymentStatus) {
      params = params.set('paymentStatus', paymentStatus);
    }

    return this.http.get<any[]>(`${this.apiUrl}/payment-report`, { params });
  }

  // Customer Report
  getCustomerReport(year?: number, month?: number): Observable<any[]> {
    let params = new HttpParams();

    if (year) params = params.set('year', year);
    if (month) params = params.set('month', month);

    return this.http.get<any[]>(`${this.apiUrl}/customer-report`, { params });
  }
}
