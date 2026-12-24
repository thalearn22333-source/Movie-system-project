import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Review } from '../models/review';

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private apiUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getReviews(): Observable<Review[]> {
    return this.http.get<Review[]>(this.apiUrl);
  }
  createReview(movieId: number, rating: number, comment: string): Observable<Review> {
    return this.http.post<Review>(this.apiUrl, { movieId, rating, comment });
  }
  updateReview(
    id: number,
    movieId: number,
    rating: number,
    comment: string,
  ): Observable<string> {
    return this.http.put(`${this.apiUrl}/${id}`, { movieId, rating, comment }, {
      responseType: 'text',
    });
  }
  deleteReview(id: number): Observable<string> {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      responseType: 'text',
    });
  }
}
