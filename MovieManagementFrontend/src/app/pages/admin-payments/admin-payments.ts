import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { Payment } from '../../models/payment';
import { PaymentService } from '../../services/payment';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
@Component({
  selector: 'app-admin-payments',
  imports: [NgClass, CurrencyPipe, DatePipe, RouterLink, FormsModule],
  templateUrl: './admin-payments.html',
  styleUrl: './admin-payments.css',
})
export class AdminPayments implements OnInit {
  payments: Payment[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';
  searchTerm = '';
  statusFilter = '';
  currentPage = 1;
  readonly pageSize = 10;
  isConfirmDialogOpen = false;
  selectedPaymentId: number | null = null;
  isConfirming = false;
  isAdmin = false;

  constructor(
    private paymentService: PaymentService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.authService.getRole() === 'Admin';
    this.loadPayments();
  }

  loadPayments(): void {
    this.isLoading = true;

    this.paymentService.getPayments().subscribe({
      next: (data) => {
        this.payments = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.errorMessage = 'Unable to load payments.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  confirmPayment(id: number): void {
    if (!this.isAdmin) return;

    this.selectedPaymentId = id;
    this.isConfirmDialogOpen = true;
  }

  confirmSelectedPayment(): void {
    if (this.selectedPaymentId === null) {
      return;
    }

    const id = this.selectedPaymentId;
    this.isConfirming = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.paymentService.confirmPayment(id).subscribe({
      next: (response) => {
        this.successMessage = response;
        this.isConfirmDialogOpen = false;
        this.selectedPaymentId = null;
        this.isConfirming = false;
        this.loadPayments();
      },
      error: (error) => {
        this.errorMessage =
          typeof error.error === 'string' ? error.error : 'Unable to confirm payment.';
        this.isConfirmDialogOpen = false;
        this.selectedPaymentId = null;
        this.isConfirming = false;
        this.cdr.detectChanges();
      },
    });
  }

  closeConfirmDialog(): void {
    if (!this.isConfirming) {
      this.isConfirmDialogOpen = false;
      this.selectedPaymentId = null;
    }
  }

  get filteredPayments(): Payment[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.payments.filter((payment) => {
      const matchesStatus = !this.statusFilter || payment.paymentStatus === this.statusFilter;
      const matchesSearch =
        !search ||
        payment.id.toString().includes(search) ||
        payment.bookingId.toString().includes(search) ||
        (payment.userName || '').toLowerCase().includes(search) ||
        (payment.paymentMethod || '').toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredPayments.length / this.pageSize));
  }

  get paginatedPayments(): Payment[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredPayments.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredPayments.length === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredPayments.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'Paid':
        return 'bg-green-500/20 text-green-400';
      case 'Failed':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  }
}
