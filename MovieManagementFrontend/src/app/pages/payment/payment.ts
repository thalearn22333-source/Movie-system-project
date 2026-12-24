import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PaymentService } from '../../services/payment';
import { DotLottie } from '@lottiefiles/dotlottie-web';

@Component({
  selector: 'app-payment',
  imports: [FormsModule],
  templateUrl: './payment.html',
  styleUrl: './payment.css',
})
export class Payment implements OnInit, OnDestroy {
  @ViewChild('successAnimation') successAnimation?: ElementRef<HTMLCanvasElement>;

  bookingId = 0;
  paymentMethod = 'Cash';

  isLoading = false;
  errorMessage = '';
  successMessage = '';
  private successPlayer: DotLottie | null = null;
  private redirectTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private paymentService: PaymentService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.bookingId = Number(this.route.snapshot.queryParamMap.get('bookingId'));
  }

  createPayment(): void {
    if (!this.bookingId) {
      this.errorMessage = 'Invalid booking ID.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      bookingId: this.bookingId,
      paymentMethod: this.paymentMethod,
    };

    this.paymentService.createPayment(request).subscribe({
      next: (response) => {
        console.log('Payment created:', response);

        this.successMessage = 'Payment created successfully!';
        this.isLoading = false;

        this.cdr.detectChanges();
        setTimeout(() => this.playSuccessAnimation());

        this.redirectTimer = setTimeout(() => {
          this.router.navigate(['/my-bookings']);
        }, 3500);
      },

      error: (error) => {
        console.error('Payment error:', error);

        this.errorMessage =
          typeof error.error === 'string'
            ? error.error
            : error.error?.message || 'Unable to create payment.';

        this.isLoading = false;

        this.cdr.detectChanges();
      },
    });
  }

  private playSuccessAnimation(): void {
    if (!this.successAnimation?.nativeElement) {
      return;
    }

    this.successPlayer?.destroy();
    this.successPlayer = new DotLottie({
      canvas: this.successAnimation.nativeElement,
      src: 'https://assets-v2.lottiefiles.com/a/90ed30d6-1188-11ee-b87c-4bb1d187c461/PK8lp5Ut8O.lottie',
      autoplay: true,
      loop: false,
      backgroundColor: 'transparent',
      speed: 0.65,
    });
  }

  ngOnDestroy(): void {
    if (this.redirectTimer) {
      clearTimeout(this.redirectTimer);
    }
    this.successPlayer?.destroy();
  }
}
