import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Movie } from '../../models/movie';
import { MovieService } from '../../services/movie.service';
import { Router, RouterLink } from '@angular/router';
import { AuthSessionService } from '../../services/auth-session';
import { FormsModule } from '@angular/forms';
import AOS from 'aos';

@Component({
  selector: 'app-home',
  imports: [RouterLink, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit, OnDestroy {
  movies: Movie[] = [];
  isLoading = false;
  errorMessage = '';
  mobileMenuOpen = false;
  failedPosterIds = new Set<number>();
  searchTerm = '';
  categoryFilter = '';
  ratingFilter = '';
  currentSlide = 0;
  private slideInterval: ReturnType<typeof setInterval> | null = null;
  private hoverPaused = false;
  manualPaused = false;
  private swipeStartX: number | null = null;

  // Authentication information
  isLoggedIn = false;
  fullName = '';
  role = '';

  constructor(
    private movieService: MovieService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private authSession: AuthSessionService,
  ) {}

  ngOnInit(): void {
    this.checkLogin();
    this.loadMovies();
  }

  ngOnDestroy(): void {
    this.stopSlideshow();
  }

  checkLogin(): void {
    this.isLoggedIn = this.authSession.isAuthenticated();
    if (!this.isLoggedIn) {
      this.authSession.clear();
    }
    this.fullName = localStorage.getItem('fullName') || '';
    this.role = localStorage.getItem('role') || '';
  }

  loadMovies(): void {
    this.isLoading = true;

    this.movieService.getMovies().subscribe({
      next: (data) => {
        this.movies = data;
        this.isLoading = false;
        this.currentSlide = 0;
        this.startSlideshow();
        this.cdr.detectChanges();
        setTimeout(() => AOS.refreshHard());
      },

      error: (error) => {
        console.error('Error loading movies:', error);
        this.errorMessage = 'Unable to load movies.';
        this.isLoading = false;

        this.cdr.detectChanges();
      },
    });
  }

  viewDetails(movieId: number): void {
    this.router.navigate(['/movies', movieId]);
  }

  get categories(): string[] {
    return [
      ...new Set(
        this.movies
          .map((movie) => movie.categoryName)
          .filter((category): category is string => !!category),
      ),
    ].sort((a, b) => a.localeCompare(b));
  }

  get filteredMovies(): Movie[] {
    const search = this.searchTerm.trim().toLowerCase();
    return this.movies.filter((movie) => {
      const matchesSearch =
        !search ||
        movie.title.toLowerCase().includes(search) ||
        (movie.categoryName || '').toLowerCase().includes(search);
      const matchesCategory = !this.categoryFilter || movie.categoryName === this.categoryFilter;
      const matchesRating =
        !this.ratingFilter ||
        (this.ratingFilter === '9' && movie.rating >= 9) ||
        (this.ratingFilter === '8' && movie.rating >= 8) ||
        (this.ratingFilter === '7' && movie.rating >= 7);

      return matchesSearch && matchesCategory && matchesRating;
    });
  }

  get featuredMovies(): Movie[] {
    return [...this.filteredMovies].sort((a, b) => b.rating - a.rating).slice(0, 4);
  }

  get heroSlides(): Movie[] {
    return [...this.movies]
      .sort((a, b) => b.rating - a.rating)
      .filter((movie) => !!movie.poster)
      .slice(0, 5);
  }

  get activeSlide(): Movie | null {
    return this.heroSlides[this.currentSlide] || null;
  }

  startSlideshow(): void {
    this.stopSlideshow();
    if (this.heroSlides.length > 1) {
      this.slideInterval = setInterval(() => {
        if (!this.manualPaused && !this.hoverPaused) {
          this.nextSlide();
          this.cdr.detectChanges();
        }
      }, 5000);
    }
  }

  stopSlideshow(): void {
    if (this.slideInterval) {
      clearInterval(this.slideInterval);
      this.slideInterval = null;
    }
  }

  pauseSlideshow(): void {
    this.hoverPaused = true;
  }

  resumeSlideshow(): void {
    this.hoverPaused = false;
  }

  toggleSlideshow(): void {
    this.manualPaused = !this.manualPaused;
  }

  get slideshowPaused(): boolean {
    return this.manualPaused || this.hoverPaused;
  }

  onHeroKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.previousSlide();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextSlide();
    }
  }

  onHeroPointerDown(event: PointerEvent): void {
    if (event.pointerType === 'touch' || event.pointerType === 'pen') {
      this.swipeStartX = event.clientX;
    }
  }

  onHeroPointerUp(event: PointerEvent): void {
    if (this.swipeStartX === null || (event.pointerType !== 'touch' && event.pointerType !== 'pen')) {
      return;
    }

    const distance = event.clientX - this.swipeStartX;
    this.swipeStartX = null;
    if (Math.abs(distance) < 50) {
      return;
    }

    if (distance < 0) {
      this.nextSlide();
    } else {
      this.previousSlide();
    }
  }

  nextSlide(): void {
    if (this.heroSlides.length) {
      this.currentSlide = (this.currentSlide + 1) % this.heroSlides.length;
    }
  }

  previousSlide(): void {
    if (this.heroSlides.length) {
      this.currentSlide =
        (this.currentSlide - 1 + this.heroSlides.length) % this.heroSlides.length;
    }
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
  }

  get browseMovies(): Movie[] {
    const featuredIds = new Set(this.featuredMovies.map((movie) => movie.id));
    return this.filteredMovies.filter((movie) => !featuredIds.has(movie.id));
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.categoryFilter = '';
    this.ratingFilter = '';
  }

  exploreMovies(): void {
    document.getElementById('movies')?.scrollIntoView({ behavior: 'smooth' });
  }

  scrollToMovies(event?: Event): void {
    event?.preventDefault();
    document.getElementById('movies')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  goHome(event?: Event): void {
    event?.preventDefault();
    this.router.navigate(['/']).finally(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  markPosterFailed(movieId: number): void {
    this.failedPosterIds.add(movieId);
  }

  logout(): void {
    this.authSession.clear();
    this.checkLogin();
    this.mobileMenuOpen = false;
    this.router.navigate(['/']);
  }
}
