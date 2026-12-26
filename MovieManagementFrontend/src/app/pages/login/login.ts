// import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { AuthService } from '../../services/auth';
import { LoginRequest } from '../../models/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login implements OnInit {
  email = '';
  password = '';
  showPassword = false;

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  emailError = '';
  passwordError = '';
  returnUrl: string | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const registeredEmail = this.route.snapshot.queryParamMap.get('email');
    if (registeredEmail) {
      this.email = registeredEmail;
    }
    if (this.route.snapshot.queryParamMap.get('registered') === 'true') {
      this.successMessage = 'Registration successful. Please log in.';
    }
  }

  login(): void {
    if (this.isLoading) {
      return;
    }

    this.emailError = '';
    this.passwordError = '';
    this.errorMessage = '';

    const email = this.email.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      this.emailError = 'Email is required.';
    } else if (!emailPattern.test(email)) {
      this.emailError = 'Enter a valid email address.';
    }

    if (!this.password) {
      this.passwordError = 'Password is required.';
    }

    if (this.emailError || this.passwordError) {
      return;
    }

    const loginData: LoginRequest = {
      email,
      password: this.password,
    };

    this.isLoading = true;
    this.errorMessage = '';

    this.authService
      .login(loginData)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (response) => {
          localStorage.setItem('token', response.token);
          localStorage.setItem('userId', response.user.id.toString());
          localStorage.setItem('fullName', response.user.fullName);
          localStorage.setItem('email', response.user.email);
          localStorage.setItem('role', response.user.role);
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          if (returnUrl?.startsWith('/') && !returnUrl.startsWith('//')) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.router.navigate([
              response.user.role === 'Admin' || response.user.role === 'Staff'
                ? '/admin-dashboard'
                : '/',
            ]);
          }
        },

        error: (error) => {
          if (error.status === 401) {
            this.errorMessage = 'Invalid email or password.';
          } else if (error.status === 429) {
            this.errorMessage = 'Too many login attempts. Please try again later.';
          } else if (error.status === 0) {
            this.errorMessage = 'Unable to reach the server. Check your connection.';
          } else {
            this.errorMessage =
              typeof error.error === 'string'
                ? error.error
                : error.error?.message || 'Unable to log in. Please try again.';
          }
        },
      });
  }
}
