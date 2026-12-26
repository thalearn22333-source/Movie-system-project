import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Review } from '../../models/review';
import { ReviewService } from '../../services/review';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
@Component({
  selector: 'app-admin-reviews',
  imports: [DatePipe, RouterLink, FormsModule],
  templateUrl: './admin-reviews.html',
  styleUrl: './admin-reviews.css',
})
export class AdminReviews implements OnInit {
  reviews: Review[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  searchTerm = '';
  ratingFilter = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDeleteDialogOpen = false;
  selectedReview: Review | null = null;
  isDetailsDialogOpen = false;
  isDeleting = false;
  isAdmin = false;
  constructor(
    private reviewService: ReviewService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.getRole() === 'Admin';
    this.loadReviews();
  }

  loadReviews(): void {
    this.isLoading = true;

    this.reviewService.getReviews().subscribe({
      next: (data) => {
        this.reviews = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.errorMessage = 'Unable to load reviews.';
        this.isLoading = false;
        this.cdr.detectChanges();
        console.error(error);
      },
    });
  }
  deleteReview(id: number): void {
    // Only Admin can delete reviews
    if (!this.isAdmin) return;

    this.selectedReview = this.reviews.find((review) => review.id === id) || null;
    this.isDeleteDialogOpen = true;
  }

  viewReview(id: number): void {
    this.selectedReview = this.reviews.find((review) => review.id === id) || null;
    this.isDetailsDialogOpen = this.selectedReview !== null;
  }

  closeDetailsDialog(): void {
    this.isDetailsDialogOpen = false;
    this.selectedReview = null;
  }

  confirmDeleteReview(): void {
    if (!this.isAdmin || !this.selectedReview) return;

    if (!this.selectedReview) {
      return;
    }

    const id = this.selectedReview.id;
    this.isDeleting = true;
    this.reviewService.deleteReview(id).subscribe({
      next: () => {
        this.errorMessage = '';
        this.successMessage = 'Review deleted successfully!';
        this.isDeleteDialogOpen = false;
        this.selectedReview = null;
        this.isDeleting = false;
        this.loadReviews();
      },
      error: (error) => {
        this.errorMessage = error.error || 'Unable to delete review.';
        this.isDeleteDialogOpen = false;
        this.selectedReview = null;
        this.isDeleting = false;
        console.error(error);
      },
    });
  }

  closeDeleteDialog(): void {
    if (!this.isDeleting) {
      this.isDeleteDialogOpen = false;
      this.selectedReview = null;
    }
  }

  get filteredReviews(): Review[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.reviews.filter((review) => {
      const matchesRating = !this.ratingFilter || review.rating.toString() === this.ratingFilter;
      const matchesSearch =
        !search ||
        review.id.toString().includes(search) ||
        (review.movieTitle || '').toLowerCase().includes(search) ||
        (review.userName || '').toLowerCase().includes(search) ||
        (review.comment || '').toLowerCase().includes(search);

      return matchesRating && matchesSearch;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredReviews.length / this.pageSize));
  }

  get paginatedReviews(): Review[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredReviews.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredReviews.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredReviews.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }
}
