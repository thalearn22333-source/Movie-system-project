import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Director } from '../../models/director';
import { DirectorService } from '../../services/director';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-admin-directors',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-directors.html',
  styleUrl: './admin-directors.css',
})
export class AdminDirectors implements OnInit {
  directors: Director[] = [];

  loading = true;
  errorMessage = '';
  loadErrorMessage = '';
  searchTerm = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;
  directorForm = {
    fullName: '',
    gender: '',
    dateOfBirth: '',
    nationality: '',
  };
  isEditMode = false;
  selectedDirectorId: number | null = null;
  isSubmitting = false;
  successMessage = '';
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedDirectorId = null;
    this.isDrawerOpen = false;

    this.directorForm = {
      fullName: '',
      gender: '',
      dateOfBirth: '',
      nationality: '',
    };

    this.successMessage = '';
    this.errorMessage = '';
  }
  constructor(
    private directorService: DirectorService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadDirectors();
  }

  loadDirectors(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.directorService.getDirectors().subscribe({
      next: (data) => {
        this.directors = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading directors:', error);

        this.loadErrorMessage = 'Unable to load directors.';
        this.loading = false;

        this.cdr.detectChanges();
      },
    });
  }

  get filteredDirectors(): Director[] {
    const search = this.searchTerm.trim().toLowerCase();
    if (!search) {
      return [...this.directors];
    }

    return this.directors.filter(
      (director) =>
        director.fullName.toLowerCase().includes(search) ||
        (director.gender || '').toLowerCase().includes(search) ||
        (director.nationality || '').toLowerCase().includes(search),
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredDirectors.length / this.pageSize));
  }

  get paginatedDirectors(): Director[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredDirectors.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredDirectors.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredDirectors.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedDirectorId = null;
    this.errorMessage = '';
    this.directorForm = {
      fullName: '',
      gender: '',
      dateOfBirth: '',
      nationality: '',
    };
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (!this.isSubmitting) {
      this.cancelEdit();
    }
  }

  addDirector(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.directorForm.fullName.trim()) {
      this.errorMessage = 'Director name is required.';
      return;
    }

    this.isSubmitting = true;

    this.directorService
      .createDirector({
        ...this.directorForm,
        dateOfBirth: this.directorForm.dateOfBirth || null,
      })
      .subscribe({
        next: () => {
          this.successMessage = 'Director created successfully!';

          this.directorForm = {
            fullName: '',
            gender: '',
            dateOfBirth: '',
            nationality: '',
          };

          this.isDrawerOpen = false;
          this.isEditMode = false;
          this.selectedDirectorId = null;
          this.currentPage = 1;
          this.loadDirectors();
          this.isSubmitting = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error creating director:', error);

          this.errorMessage = error.error?.message || error.error || 'Unable to create director.';

          this.isSubmitting = false;
          this.cdr.detectChanges();
        },
      });
  }
  editDirector(director: Director): void {
    this.isEditMode = true;
    this.selectedDirectorId = director.id;
    this.isDrawerOpen = true;

    this.successMessage = '';
    this.errorMessage = '';

    this.directorForm = {
      fullName: director.fullName,
      gender: director.gender || '',
      dateOfBirth: director.dateOfBirth ? director.dateOfBirth.substring(0, 10) : '',
      nationality: director.nationality || '',
    };

  }
  updateDirector(): void {
    if (this.selectedDirectorId === null) {
      return;
    }

    this.successMessage = '';
    this.errorMessage = '';

    if (!this.directorForm.fullName.trim()) {
      this.errorMessage = 'Director name is required.';
      return;
    }

    this.isSubmitting = true;

    this.directorService
      .updateDirector(this.selectedDirectorId, {
        ...this.directorForm,
        dateOfBirth: this.directorForm.dateOfBirth || null,
      })
      .subscribe({
        next: () => {
          this.cancelEdit();

          this.successMessage = 'Director updated successfully!';
          this.errorMessage = '';

          this.loadDirectors();

          this.isSubmitting = false;
          this.cdr.detectChanges();
        },
        error: (error) => {
          console.error('Error updating director:', error);

          this.errorMessage = error.error?.message || error.error || 'Unable to update director.';

          this.isSubmitting = false;
          this.cdr.detectChanges();
        },
      });
  }
  deleteDirector(id: number): void {
    const confirmDelete = window.confirm('Are you sure you want to delete this director?');

    if (!confirmDelete) {
      return;
    }

    this.directorService.deleteDirector(id).subscribe({
      next: () => {
        this.successMessage = 'Director deleted successfully!';
        this.errorMessage = '';

        this.loadDirectors();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting director:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to delete director.';

        this.cdr.detectChanges();
      },
    });
  }
}
