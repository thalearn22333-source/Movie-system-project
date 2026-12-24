import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { RegisterRequest } from '../../models/auth';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register implements OnInit {
  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  showConfirmPassword = false;

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  fullNameError = '';
  emailError = '';
  passwordError = '';
  confirmPasswordError = '';
  returnUrl: string | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
  }

  register(): void {
    this.errorMessage = '';
    this.successMessage = '';
    this.fullNameError = '';
    this.emailError = '';
    this.passwordError = '';
    this.confirmPasswordError = '';

    const fullName = this.fullName.trim();
    const email = this.email.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName) {
      this.fullNameError = 'Full name is required.';
    }
    if (!email) {
      this.emailError = 'Email is required.';
    } else if (!emailPattern.test(email)) {
      this.emailError = 'Enter a valid email address.';
    }
    if (!this.password) {
      this.passwordError = 'Password is required.';
    } else if (this.password.length < 8) {
      this.passwordError = 'Password must be at least 8 characters.';
    }
    if (!this.confirmPassword) {
      this.confirmPasswordError = 'Please confirm your password.';
    } else if (this.password !== this.confirmPassword) {
      this.confirmPasswordError = 'Passwords do not match.';
    }

    if (
      this.fullNameError ||
      this.emailError ||
      this.passwordError ||
      this.confirmPasswordError
    ) {
      return;
    }

    const registerData: RegisterRequest = {
      fullName,
      email,
      password: this.password,
    };

    this.isLoading = true;

    this.authService.register(registerData).subscribe({
      next: (response) => {
        this.successMessage = 'Registration successful!';
        this.isLoading = false;
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.router.navigate(['/login'], {
          queryParams: {
            registered: 'true',
            email,
            ...(returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? { returnUrl } : {}),
          },
        });
      },

      error: (error) => {
        if (error.status === 409) {
          this.errorMessage = 'An account with this email already exists.';
        } else if (error.status === 400) {
          this.errorMessage =
            typeof error.error === 'string'
              ? error.error
              : error.error?.message || 'Please check your registration details.';
        } else if (error.status === 429) {
          this.errorMessage = 'Too many attempts. Please try again later.';
        } else if (error.status === 0) {
          this.errorMessage = 'Unable to reach the server. Check your connection.';
        } else {
          this.errorMessage =
            typeof error.error === 'string'
              ? error.error
              : error.error?.message || 'Registration failed.';
        }
        this.isLoading = false;
      },
    });
  }

  validateConfirmPassword(): void {
    if (this.confirmPassword && this.password !== this.confirmPassword) {
      this.confirmPasswordError = 'Passwords do not match.';
    } else {
      this.confirmPasswordError = '';
    }
  }
}
