import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Actor } from '../../models/actor';
import { ActorService } from '../../services/actor';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-admin-actors',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-actors.html',
  styleUrl: './admin-actors.css',
})
export class AdminActors implements OnInit {
  private actorService = inject(ActorService);
  private cdr = inject(ChangeDetectorRef);

  actors: Actor[] = [];
  loading = true;
  errorMessage = '';
  loadErrorMessage = '';
  searchTerm = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;
  actorForm = {
    fullName: '',
    gender: '',
    dateOfBirth: '',
    nationality: '',
  };
  isEditMode = false;
  selectedActorId: number | null = null;
  isSubmitting = false;
  successMessage = '';
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedActorId = null;
    this.isDrawerOpen = false;

    this.actorForm = {
      fullName: '',
      gender: '',
      dateOfBirth: '',
      nationality: '',
    };

    this.successMessage = '';
    this.errorMessage = '';
  }
  ngOnInit(): void {
    this.loadActors();
  }

  loadActors(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.actorService.getActors().subscribe({
      next: (data) => {
        this.actors = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading actors:', error);
        this.loadErrorMessage = 'Unable to load actors.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get filteredActors(): Actor[] {
    const search = this.searchTerm.trim().toLowerCase();
    if (!search) {
      return [...this.actors];
    }

    return this.actors.filter(
      (actor) =>
        actor.fullName.toLowerCase().includes(search) ||
        (actor.gender || '').toLowerCase().includes(search) ||
        (actor.nationality || '').toLowerCase().includes(search),
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredActors.length / this.pageSize));
  }

  get paginatedActors(): Actor[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredActors.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredActors.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredActors.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedActorId = null;
    this.errorMessage = '';
    this.actorForm = {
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

  addActor(): void {
    if (!this.actorForm.fullName.trim()) {
      this.errorMessage = 'Actor name is required.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      fullName: this.actorForm.fullName,
      gender: this.actorForm.gender,
      dateOfBirth: this.actorForm.dateOfBirth || null,
      nationality: this.actorForm.nationality,
    };

    this.actorService.createActor(request).subscribe({
      next: () => {
        this.successMessage = 'Actor created successfully!';

        this.actorForm = {
          fullName: '',
          gender: '',
          dateOfBirth: '',
          nationality: '',
        };

        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedActorId = null;
        this.currentPage = 1;
        this.loadActors();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating actor:', error);
        this.errorMessage = 'Unable to create actor.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  editActor(actor: Actor): void {
    this.isEditMode = true;
    this.selectedActorId = actor.id;
    this.isDrawerOpen = true;

    this.actorForm = {
      fullName: actor.fullName,
      gender: actor.gender || '',
      dateOfBirth: actor.dateOfBirth ? actor.dateOfBirth.substring(0, 10) : '',
      nationality: actor.nationality || '',
    };

    this.successMessage = '';
    this.errorMessage = '';
  }
  updateActor(): void {
    if (this.selectedActorId === null) return;

    if (!this.actorForm.fullName.trim()) {
      this.errorMessage = 'Actor name is required.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = {
      fullName: this.actorForm.fullName,
      gender: this.actorForm.gender,
      dateOfBirth: this.actorForm.dateOfBirth || null,
      nationality: this.actorForm.nationality,
    };

    this.actorService.updateActor(this.selectedActorId, request).subscribe({
      next: () => {
        this.cancelEdit();
        this.successMessage = 'Actor updated successfully!';
        this.loadActors();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating actor:', error);
        this.errorMessage = 'Unable to update actor.';
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  deleteActor(id: number): void {
    const confirmed = window.confirm('Are you sure you want to delete this actor?');

    if (!confirmed) return;

    this.errorMessage = '';
    this.successMessage = '';

    this.actorService.deleteActor(id).subscribe({
      next: () => {
        this.successMessage = 'Actor deleted successfully!';

        if (this.selectedActorId === id) {
          this.cancelEdit();
        }

        this.loadActors();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting actor:', error);

        this.errorMessage =
          error.status === 409
            ? 'Cannot delete this actor because they are linked to movies.'
            : 'Unable to delete actor.';

        this.cdr.detectChanges();
      },
    });
  }
}
