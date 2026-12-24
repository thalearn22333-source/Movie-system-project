import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Movie } from '../../models/movie';
import { Category } from '../../models/category';
import { Director } from '../../models/director';
import { MovieService } from '../../services/movie.service';
import { CategoryService } from '../../services/category';
import { DirectorService } from '../../services/director';
import { FormsModule } from '@angular/forms';
import { MovieRequest } from '../../models/movie-request';
import { RouterLink } from '@angular/router';
// import { Router } from '@angular/router';
@Component({
  selector: 'app-admin-movies',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-movies.html',
  styleUrl: './admin-movies.css',
})
export class AdminMovies implements OnInit {
  movies: Movie[] = [];
  categories: Category[] = [];
  directors: Director[] = [];
  successMessage = '';
  isSubmitting = false;
  loading = true;
  errorMessage = '';
  isEditMode = false;
  selectedMovieId: number | null = null;
  failedPosterIds = new Set<number>();
  currentPage = 1;
  readonly pageSize = 10;
  searchTerm = '';
  categoryFilter = '';
  sortBy = 'titleAsc';
  isDrawerOpen = false;

  movieForm: MovieRequest = {
    title: '',
    description: '',
    duration: 0,
    releaseDate: '',
    poster: '',
    trailerUrl: '',
    rating: 0,
    categoryId: 0,
    directorId: 0,
  };

  constructor(
    private movieService: MovieService,
    private categoryService: CategoryService,
    private directorService: DirectorService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadMovies();
    this.loadCategories();
    this.loadDirectors();
  }

  // Load Movies
  loadMovies(): void {
    this.movieService.getMovies().subscribe({
      next: (data) => {
        this.movies = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading movies:', error);
        this.errorMessage = 'Unable to load movies.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredMovies.length / this.pageSize));
  }

  get filteredMovies(): Movie[] {
    const search = this.searchTerm.trim().toLowerCase();
    const filtered = this.movies.filter((movie) => {
      const matchesSearch =
        !search ||
        movie.title.toLowerCase().includes(search) ||
        (movie.directorName || '').toLowerCase().includes(search) ||
        (movie.categoryName || '').toLowerCase().includes(search);
      const matchesCategory =
        !this.categoryFilter ||
        (movie.categoryName || '').toLowerCase() === this.categoryFilter.toLowerCase();

      return matchesSearch && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      switch (this.sortBy) {
        case 'titleDesc':
          return b.title.localeCompare(a.title);
        case 'ratingDesc':
          return b.rating - a.rating;
        case 'releaseDesc':
          return (b.releaseDate || '').localeCompare(a.releaseDate || '');
        case 'releaseAsc':
          return (a.releaseDate || '').localeCompare(b.releaseDate || '');
        case 'titleAsc':
        default:
          return a.title.localeCompare(b.title);
      }
    });
  }

  get paginatedMovies(): Movie[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredMovies.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredMovies.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredMovies.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    const nextPage = Math.min(Math.max(page, 1), this.totalPages);
    if (nextPage === this.currentPage) {
      return;
    }

    this.currentPage = nextPage;
    this.cdr.detectChanges();
  }

  // Load Categories
  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      },
    });
  }

  // Load Directors
  loadDirectors(): void {
    this.directorService.getDirectors().subscribe({
      next: (data) => {
        this.directors = data;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading directors:', error);
      },
    });
  }
  addMovie(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.movieForm.title.trim() ||
      this.movieForm.duration <= 0 ||
      this.movieForm.categoryId <= 0 ||
      this.movieForm.directorId <= 0
    ) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    this.isSubmitting = true;

    this.movieService.createMovie(this.movieForm).subscribe({
      next: (response) => {
        this.successMessage = 'Movie created successfully!';

        this.movieForm = {
          title: '',
          description: '',
          duration: 0,
          releaseDate: '',
          poster: '',
          trailerUrl: '',
          rating: 0,
          categoryId: 0,
          directorId: 0,
        };

        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedMovieId = null;
        this.currentPage = 1;
        this.loadMovies();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating movie:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to create movie.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  editMovie(movie: Movie): void {
    this.isEditMode = true;
    this.selectedMovieId = movie.id;
    this.isDrawerOpen = true;

    this.successMessage = '';
    this.errorMessage = '';

    this.movieForm = {
      title: movie.title,
      description: movie.description || '',
      duration: movie.duration,
      releaseDate: movie.releaseDate || '',
      poster: movie.poster || '',
      trailerUrl: movie.trailerUrl || '',
      rating: movie.rating,
      categoryId: movie.categoryId || 0,
      directorId: movie.directorId || 0,
    };

  }
  updateMovie(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.selectedMovieId === null) {
      return;
    }

    if (
      !this.movieForm.title.trim() ||
      this.movieForm.duration <= 0 ||
      this.movieForm.categoryId <= 0 ||
      this.movieForm.directorId <= 0
    ) {
      this.errorMessage = 'Please fill in all required fields.';
      return;
    }

    this.isSubmitting = true;

    this.movieService.updateMovie(this.selectedMovieId, this.movieForm).subscribe({
      next: () => {
        this.successMessage = 'Movie updated successfully!';

        this.cancelEdit();
        this.loadMovies();

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating movie:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to update movie.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedMovieId = null;
    this.isDrawerOpen = false;

    this.movieForm = {
      title: '',
      description: '',
      duration: 0,
      releaseDate: '',
      poster: '',
      trailerUrl: '',
      rating: 0,
      categoryId: 0,
      directorId: 0,
    };
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedMovieId = null;
    this.errorMessage = '';
    this.movieForm = {
      title: '',
      description: '',
      duration: 0,
      releaseDate: '',
      poster: '',
      trailerUrl: '',
      rating: 0,
      categoryId: 0,
      directorId: 0,
    };
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (!this.isSubmitting) {
      this.cancelEdit();
    }
  }
  deleteMovie(id: number): void {
    const confirmDelete = window.confirm('Are you sure you want to delete this movie?');

    if (!confirmDelete) {
      return;
    }

    this.movieService.deleteMovie(id).subscribe({
      next: () => {
        this.successMessage = 'Movie deleted successfully!';
        this.errorMessage = '';

        this.loadMovies();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting movie:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to delete movie.';

        this.cdr.detectChanges();
      },
    });
  }

  markPosterFailed(movieId: number): void {
    this.failedPosterIds.add(movieId);
  }

  getYouTubeEmbedUrl(url?: string): string | null {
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
        const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
        if (['embed', 'shorts', 'live'].includes(pathParts[0])) {
          videoId = pathParts[1] || '';
        }
      }
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(videoId)
      ? `https://www.youtube.com/embed/${videoId}`
      : null;
  }
}
