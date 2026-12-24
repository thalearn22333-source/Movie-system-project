import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Category } from '../../models/category';
import { CategoryService } from '../../services/category';
import { RouterLink } from '@angular/router';
@Component({
  selector: 'app-admin-categories',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin-categories.html',
  styleUrl: './admin-categories.css',
})
export class AdminCategories implements OnInit {
  categories: Category[] = [];
  categoryForm = {
    categoryName: '',
    description: '',
  };
  isEditMode = false;
  selectedCategoryId: number | null = null;
  isSubmitting = false;
  successMessage = '';

  loading = true;
  errorMessage = '';
  loadErrorMessage = '';
  searchTerm = '';
  currentPage = 1;
  readonly pageSize = 10;
  isDrawerOpen = false;

  constructor(
    private categoryService: CategoryService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  // Load all categories
  loadCategories(): void {
    this.loading = true;
    this.loadErrorMessage = '';

    this.categoryService.getCategories().subscribe({
      next: (data) => {
        this.categories = data;
        if (this.currentPage > this.totalPages) {
          this.currentPage = this.totalPages;
        }
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading categories:', error);

        this.loadErrorMessage = 'Unable to load categories.';
        this.loading = false;

        this.cdr.detectChanges();
      },
    });
  }

  get filteredCategories(): Category[] {
    const search = this.searchTerm.trim().toLowerCase();
    if (!search) {
      return [...this.categories];
    }

    return this.categories.filter(
      (category) =>
        category.categoryName.toLowerCase().includes(search) ||
        (category.description || '').toLowerCase().includes(search),
    );
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredCategories.length / this.pageSize));
  }

  get paginatedCategories(): Category[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredCategories.slice(startIndex, startIndex + this.pageSize);
  }

  get firstItemNumber(): number {
    return this.filteredCategories.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemNumber(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredCategories.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    this.currentPage = Math.min(Math.max(page, 1), this.totalPages);
  }

  addCategory(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.categoryForm.categoryName.trim()) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    this.isSubmitting = true;

    this.categoryService.createCategory(this.categoryForm).subscribe({
      next: () => {
        this.successMessage = 'Category created successfully!';

        this.categoryForm = {
          categoryName: '',
          description: '',
        };

        this.isDrawerOpen = false;
        this.isEditMode = false;
        this.selectedCategoryId = null;
        this.loadCategories();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error creating category:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to create category.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  editCategory(category: Category): void {
    this.isEditMode = true;
    this.selectedCategoryId = category.id;
    this.isDrawerOpen = true;

    this.successMessage = '';
    this.errorMessage = '';

    this.categoryForm = {
      categoryName: category.categoryName,
      description: category.description || '',
    };

  }
  updateCategory(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (this.selectedCategoryId === null) {
      return;
    }

    if (!this.categoryForm.categoryName.trim()) {
      this.errorMessage = 'Category name is required.';
      return;
    }

    this.isSubmitting = true;

    this.categoryService.updateCategory(this.selectedCategoryId, this.categoryForm).subscribe({
      next: () => {
        this.successMessage = 'Category updated successfully!';

        this.cancelEdit();
        this.loadCategories();

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error updating category:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to update category.';

        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
    });
  }
  cancelEdit(): void {
    this.isEditMode = false;
    this.selectedCategoryId = null;
    this.isDrawerOpen = false;

    this.categoryForm = {
      categoryName: '',
      description: '',
    };
  }

  openAddDrawer(): void {
    this.isEditMode = false;
    this.selectedCategoryId = null;
    this.errorMessage = '';
    this.categoryForm = {
      categoryName: '',
      description: '',
    };
    this.isDrawerOpen = true;
  }

  closeDrawer(): void {
    if (this.isSubmitting) {
      return;
    }
    this.cancelEdit();
  }
  deleteCategory(id: number): void {
    const confirmDelete = window.confirm('Are you sure you want to delete this category?');

    if (!confirmDelete) {
      return;
    }

    this.categoryService.deleteCategory(id).subscribe({
      next: () => {
        this.successMessage = 'Category deleted successfully!';
        this.errorMessage = '';

        this.loadCategories();
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error deleting category:', error);

        this.errorMessage = error.error?.message || error.error || 'Unable to delete category.';

        this.cdr.detectChanges();
      },
    });
  }
}
