import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth';
import { Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthSessionService } from '../../services/auth-session';
import { UserProfile } from '../../models/auth';
import { timeout } from 'rxjs/operators';
@Component({
  selector: 'app-profile',
  imports: [RouterLink, DatePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  private readonly profileCacheKey = 'profile';
  profile: UserProfile | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private authSession: AuthSessionService,
    private cdr: ChangeDetectorRef,
  ) {}
  logout(): void {
    this.authSession.clear();
    this.router.navigate(['/']);
  }

  loadProfile(showLoading = true): void {
    if (showLoading) {
      this.isLoading = true;
    }
    this.errorMessage = '';
    this.authService.getProfile().pipe(timeout(30000)).subscribe({
      next: (data) => {
        if (!data) {
          if (showLoading || !this.profile) {
            this.errorMessage = 'The profile response was empty.';
            this.profile = null;
          }
        } else {
          this.profile = data;
          localStorage.setItem(this.profileCacheKey, JSON.stringify(data));
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        if (showLoading || !this.profile) {
          this.errorMessage =
            error?.name === 'TimeoutError'
              ? 'Loading profile took too long. Please try again.'
              : 'Unable to load profile.';
          this.profile = null;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  ngOnInit(): void {
    try {
      const cachedProfile = localStorage.getItem(this.profileCacheKey);
      if (cachedProfile) {
        this.profile = JSON.parse(cachedProfile) as UserProfile;
        this.isLoading = false;
      }
    } catch {
      localStorage.removeItem(this.profileCacheKey);
    }

    this.loadProfile(!this.profile);
  }

  get initials(): string {
    if (!this.profile?.fullName) {
      return 'U';
    }

    return this.profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase();
  }
}
