import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminReportsService } from '../../services/admin-reports';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../services/auth';
@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './admin-reports.html',
  styleUrl: './admin-reports.css',
})
export class AdminReportsComponent implements OnInit, OnDestroy {
  isAdmin = false;
  constructor(
    private reportService: AdminReportsService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  // Filters
  selectedYear: number | undefined = 2026;
  selectedMonth: number | undefined = 12;

  // Report Data
  revenueReports: any[] = [];
  bookingReports: any[] = [];
  movieReports: any[] = [];
  paymentReports: any[] = [];
  customerReports: any[] = [];

  // Loading
  isLoading = false;
  errorMessage = '';
  revenueLoading = false;
  bookingLoading = false;
  movieLoading = false;
  paymentLoading = false;
  customerLoading = false;
  revenueError = '';
  bookingError = '';
  movieError = '';
  paymentError = '';
  customerError = '';

  private activeRequests = new Subscription();
  private requestVersion = 0;

  ngOnInit(): void {
    this.isAdmin = this.authService.getRole() === 'Admin';
    this.loadAllReports();
  }

  ngOnDestroy(): void {
    this.activeRequests.unsubscribe();
  }

  // Load All Reports
  loadAllReports(): void {
    this.activeRequests.unsubscribe();
    this.activeRequests = new Subscription();
    const requestVersion = ++this.requestVersion;

    this.isLoading = true;
    this.errorMessage = '';
    this.revenueLoading =
      this.bookingLoading =
      this.movieLoading =
      this.paymentLoading =
      this.customerLoading =
        true;
    this.revenueError =
      this.bookingError =
      this.movieError =
      this.paymentError =
      this.customerError =
        '';

    const isCurrent = () => requestVersion === this.requestVersion;
    const updateLoading = () => {
      this.isLoading =
        this.revenueLoading ||
        this.bookingLoading ||
        this.movieLoading ||
        this.paymentLoading ||
        this.customerLoading;
      this.cdr.detectChanges();
    };

    this.activeRequests.add(
      this.reportService.getRevenueReport(this.selectedYear, this.selectedMonth).subscribe({
        next: (data) => {
          if (!isCurrent()) return;
          this.revenueReports = data;
          this.revenueLoading = false;
          updateLoading();
        },
        error: () => {
          if (!isCurrent()) return;
          this.revenueError = 'Unable to load Revenue Report.';
          this.revenueLoading = false;
          updateLoading();
        },
      }),
    );

    this.activeRequests.add(
      this.reportService.getBookingReport(this.selectedYear, this.selectedMonth).subscribe({
        next: (data) => {
          if (!isCurrent()) return;
          this.bookingReports = data;
          this.bookingLoading = false;
          updateLoading();
        },
        error: () => {
          if (!isCurrent()) return;
          this.bookingError = 'Unable to load Booking Report.';
          this.bookingLoading = false;
          updateLoading();
        },
      }),
    );

    this.activeRequests.add(
      this.reportService.getMoviePopularityReport(this.selectedYear, this.selectedMonth).subscribe({
        next: (data) => {
          if (!isCurrent()) return;
          this.movieReports = data;
          this.movieLoading = false;
          updateLoading();
        },
        error: () => {
          if (!isCurrent()) return;
          this.movieError = 'Unable to load Movie Report.';
          this.movieLoading = false;
          updateLoading();
        },
      }),
    );

    this.activeRequests.add(
      this.reportService.getPaymentReport(this.selectedYear, this.selectedMonth).subscribe({
        next: (data) => {
          if (!isCurrent()) return;
          this.paymentReports = data;
          this.paymentLoading = false;
          updateLoading();
        },
        error: () => {
          if (!isCurrent()) return;
          this.paymentError = 'Unable to load Payment Report.';
          this.paymentLoading = false;
          updateLoading();
        },
      }),
    );

    this.activeRequests.add(
      this.reportService.getCustomerReport(this.selectedYear, this.selectedMonth).subscribe({
        next: (data) => {
          if (!isCurrent()) return;
          this.customerReports = data;
          this.customerLoading = false;
          updateLoading();
        },
        error: () => {
          if (!isCurrent()) return;
          this.customerError = 'Unable to load Customer Report.';
          this.customerLoading = false;
          updateLoading();
        },
      }),
    );

    this.cdr.detectChanges();
  }

  // Apply Filters
  applyFilters(): void {
    this.loadAllReports();
  }

  // Reset Filters
  resetFilters(): void {
    this.selectedYear = undefined;
    this.selectedMonth = undefined;

    this.loadAllReports();
  }
}
