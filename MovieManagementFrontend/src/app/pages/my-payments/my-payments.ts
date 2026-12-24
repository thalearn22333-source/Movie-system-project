import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Payment } from '../../models/payment';
import { PaymentService } from '../../services/payment';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-my-payments',
  imports: [DatePipe, CurrencyPipe, NgClass, FormsModule, RouterLink],
  templateUrl: './my-payments.html',
  styleUrl: './my-payments.css',
})
export class MyPayments implements OnInit {
  payments: Payment[] = [];
  isLoading = false;
  errorMessage = '';
  searchTerm = '';
  statusFilter = '';

  constructor(
    private paymentService: PaymentService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadPayments();
  }

  loadPayments(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.paymentService.getPayments().subscribe({
      next: (data) => {
        this.payments = data;
        this.isLoading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {
        this.errorMessage = 'Unable to load payments.';
        this.isLoading = false;

        this.cdr.detectChanges();
      },
    });
  }

  get filteredPayments(): Payment[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.payments.filter((payment) => {
      const matchesStatus =
        !this.statusFilter || payment.paymentStatus === this.statusFilter;
      const matchesSearch =
        !search ||
        payment.id.toString().includes(search) ||
        payment.bookingId.toString().includes(search) ||
        (payment.paymentMethod || '').toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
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

  async downloadInvoice(payment: Payment): Promise<void> {
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    const issuedDate = this.formatInvoiceDate(payment.paymentDate);

    doc.setFillColor(17, 24, 39);
    doc.rect(0, 0, 210, 34, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('MOVIE PAYMENT INVOICE', 20, 22);

    doc.setTextColor(31, 41, 55);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice: INV-${payment.id}`, 20, 48);
    doc.text(`Issued: ${issuedDate}`, 20, 55);
    doc.text(`Status: ${payment.paymentStatus}`, 20, 62);

    doc.setDrawColor(209, 213, 219);
    doc.line(20, 72, 190, 72);
    doc.setFont('helvetica', 'bold');
    doc.text('Payment details', 20, 82);

    doc.setFont('helvetica', 'normal');
    doc.text(`Customer: ${payment.userName || 'Customer'}`, 20, 94);
    doc.text(`Payment ID: #${payment.id}`, 20, 102);
    doc.text(`Booking ID: #${payment.bookingId}`, 20, 110);
    doc.text(`Payment method: ${payment.paymentMethod}`, 20, 118);
    doc.text(`Payment date: ${issuedDate}`, 20, 126);

    doc.setFillColor(249, 250, 251);
    doc.rect(20, 140, 170, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('Total', 26, 155);
    doc.text(`$${Number(payment.amount).toFixed(2)} USD`, 184, 155, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(107, 114, 128);
    doc.text('Thank you for your payment.', 105, 280, { align: 'center' });

    doc.save(`invoice-${payment.id}.pdf`);
  }

  private formatInvoiceDate(value: string | null): string {
    if (!value) {
      return 'Not paid yet';
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
  }
}
