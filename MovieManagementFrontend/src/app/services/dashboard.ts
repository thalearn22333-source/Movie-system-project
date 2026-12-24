import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private apiUrl = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  // Get Dashboard Statistics
  getStatistics(): Observable<any> {
    return this.http.get(`${this.apiUrl}/statistics`);
  }

  // Get Booking Status
  getBookingStatus(): Observable<any> {
    return this.http.get(`${this.apiUrl}/booking-status`);
  }

  // Get Popular Movies
  getPopularMovies(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/popular-movies`);
  }

  // Get Monthly Revenue
  getMonthlyRevenue(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/monthly-revenue`);
  }
}
