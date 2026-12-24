import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';

import { Movie } from '../../models/movie';
import { MovieService } from '../../services/movie.service';

import { Review } from '../../models/review';
import { ReviewService } from '../../services/review';
import { AuthSessionService } from '../../services/auth-session';

@Component({
  selector: 'app-movie-details',
  imports: [DatePipe, RouterLink, FormsModule],
  templateUrl: './movie-details.html',
  styleUrl: './movie-details.css',
})
export class MovieDetails implements OnInit {
  movie: Movie | null = null;
  reviews: Review[] = [];

  isLoading = false;
  errorMessage = '';
  reviewsLoading = false;
  reviewsError = '';
  posterFailed = false;
  trailerOpen = false;
  selectedReview: Review | null = null;
  isReviewDetailsOpen = false;
  reviewRating = 10;
  reviewComment = '';
  isSubmittingReview = false;
  reviewSubmitMessage = '';
  reviewSubmitError = '';
  editingReviewId: number | null = null;
  editRating = 10;
  editComment = '';
  isSavingReview = false;
  reviewActionError = '';
  reviewActionMessage = '';
  reviewActionNotice = '';
  reviewActionNoticeType: 'success' | 'error' = 'success';
  isDeleteReviewDialogOpen = false;
  deleteReviewTarget: Review | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private movieService: MovieService,
    private reviewService: ReviewService,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private authSession: AuthSessionService,
  ) {}

  get isAuthenticated(): boolean {
    return this.authSession.isAuthenticated();
  }

  get currentUserId(): number | null {
    const value = localStorage.getItem('userId');
    const id = value === null ? NaN : Number(value);
    return Number.isFinite(id) ? id : null;
  }

  isOwnReview(review: Review): boolean {
    return this.isAuthenticated && this.currentUserId === Number(review.userId);
  }

  startEditingReview(review: Review): void {
    this.editingReviewId = review.id;
    this.editRating = review.rating;
    this.editComment = review.comment;
    this.reviewActionNotice = '';
  }

  cancelEditingReview(): void {
    this.editingReviewId = null;
    this.editComment = '';
  }

  saveEditedReview(review: Review): void {
    if (!this.movie || this.isSavingReview) {
      return;
    }

    const comment = this.editComment.trim();
    if (!Number.isFinite(this.editRating) || this.editRating < 1 || this.editRating > 10) {
      this.reviewActionNotice = 'Rating must be from 1 to 10.';
      this.reviewActionNoticeType = 'error';
      return;
    }
    if (!comment) {
      this.reviewActionNotice = 'Comment is required.';
      this.reviewActionNoticeType = 'error';
      return;
    }

    this.reviewActionNotice = '';
    this.isSavingReview = true;
    this.reviewService.updateReview(review.id, this.movie.id, this.editRating, comment).subscribe({
      next: () => {
        this.reviewActionNotice = 'Review updated successfully.';
        this.reviewActionNoticeType = 'success';
        this.isSavingReview = false;
        this.editingReviewId = null;
        this.loadReviews(this.movie!.id);
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isSavingReview = false;
        this.reviewActionNotice =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Unable to update review.';
        this.reviewActionNoticeType = 'error';
        this.cdr.detectChanges();
      },
    });
  }

  openDeleteReviewDialog(review: Review): void {
    this.deleteReviewTarget = review;
    this.isDeleteReviewDialogOpen = true;
  }

  closeDeleteReviewDialog(): void {
    if (this.isSavingReview) {
      return;
    }
    this.isDeleteReviewDialogOpen = false;
    this.deleteReviewTarget = null;
  }

  confirmDeleteOwnReview(): void {
    const review = this.deleteReviewTarget;
    if (!review || this.isSavingReview) {
      return;
    }

    this.isSavingReview = true;
    this.reviewService.deleteReview(review.id).subscribe({
      next: () => {
        this.reviewActionNotice = 'Review deleted successfully.';
        this.reviewActionNoticeType = 'success';
        this.isSavingReview = false;
        this.isDeleteReviewDialogOpen = false;
        this.deleteReviewTarget = null;
        if (this.movie) {
          this.loadReviews(this.movie.id);
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isSavingReview = false;
        this.isDeleteReviewDialogOpen = false;
        this.deleteReviewTarget = null;
        this.reviewActionNotice =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Unable to delete review.';
        this.reviewActionNoticeType = 'error';
        this.cdr.detectChanges();
      },
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login'], {
      queryParams: { returnUrl: this.router.url },
    });
  }

  submitReview(): void {
    if (!this.movie || this.isSubmittingReview) {
      return;
    }

    if (!this.isAuthenticated) {
      this.goToLogin();
      return;
    }

    const comment = this.reviewComment.trim();
    if (!Number.isFinite(this.reviewRating) || this.reviewRating < 1 || this.reviewRating > 10) {
      this.reviewSubmitError = 'Rating must be from 1 to 10.';
      return;
    }
    if (!comment) {
      this.reviewSubmitError = 'Comment is required.';
      return;
    }

    this.reviewSubmitError = '';
    this.reviewSubmitMessage = '';
    this.isSubmittingReview = true;
    this.reviewService.createReview(this.movie.id, this.reviewRating, comment).subscribe({
      next: () => {
        this.reviewSubmitMessage = 'Review submitted successfully.';
        this.reviewComment = '';
        this.reviewRating = 10;
        this.isSubmittingReview = false;
        this.loadReviews(this.movie!.id);
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.isSubmittingReview = false;
        this.reviewSubmitError =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Unable to submit review.';
        this.cdr.detectChanges();
      },
    });
  }

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!id || isNaN(id)) {
      this.errorMessage = 'Invalid movie ID.';
      return;
    }

    this.isLoading = true;

    // Load movie information
    this.movieService.getMovieById(id).subscribe({
      next: (data) => {
        this.movie = data;
        this.isLoading = false;
        this.posterFailed = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading movie:', error);
        this.errorMessage = 'Movie not found.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });

    // Load reviews for this movie
    this.loadReviews(id);
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  openTrailer(): void {
    this.trailerOpen = true;
  }

  closeTrailer(): void {
    this.trailerOpen = false;
  }

  @HostListener('document:keydown.escape')
  dismissTrailer(): void {
    if (this.trailerOpen) {
      this.closeTrailer();
    }
  }

  viewReview(review: Review): void {
    this.selectedReview = review;
    this.isReviewDetailsOpen = true;
  }

  closeReviewDetails(): void {
    this.isReviewDetailsOpen = false;
    this.selectedReview = null;
  }

  getYouTubeEmbedUrl(url?: string): SafeResourceUrl | null {
    if (!url) {
      return null;
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url.match(/^https?:\/\//i) ? url : `https://${url}`);
    } catch {
      return null;
    }

    const host = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');
    let videoId = '';
    if (host === 'youtu.be') {
      videoId = parsedUrl.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (parsedUrl.pathname === '/watch') {
        videoId = parsedUrl.searchParams.get('v') || '';
      } else {
        const parts = parsedUrl.pathname.split('/').filter(Boolean);
        if (['embed', 'shorts', 'live'].includes(parts[0])) {
          videoId = parts[1] || '';
        }
      }
    }

    return /^[A-Za-z0-9_-]{11}$/.test(videoId)
      ? this.sanitizer.bypassSecurityTrustResourceUrl(
          `https://www.youtube.com/embed/${videoId}`,
        )
      : null;
  }

  loadReviews(movieId: number): void {
    this.reviewsLoading = true;
    this.reviewsError = '';
    this.reviewService.getReviews().subscribe({
      next: (data) => {
        const requestedMovieId = Number(movieId);
        this.reviews = data.filter((review) => Number(review.movieId) === requestedMovieId);
        this.reviewsLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.reviewsLoading = false;
        this.reviewsError = 'Unable to load reviews.';
        this.cdr.detectChanges();
      },
    });
  }
}
