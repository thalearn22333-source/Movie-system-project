import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { DashboardService } from '../../services/dashboard';
import { BaseChartDirective } from 'ng2-charts';

import {
  Chart,
  ChartConfiguration,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  LineController,
  ArcElement,
  PieController,
  Title,
  Tooltip,
  Legend,
  Filler,
  BarController,
  BarElement,
} from 'chart.js';

// Register Chart.js components
Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  LineController,
  ArcElement,
  PieController,
  BarController,
  BarElement,
);

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink, RouterLinkActive, DecimalPipe, BaseChartDirective],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit {
  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  sidebarCollapsed = false;
  mobileSidebarOpen = false;
  role = localStorage.getItem('role') || '';
  get isAdmin(): boolean {
    return this.role === 'Admin';
  }

  statistics = {
    totalMovies: 0,
    totalBookings: 0,
    totalCustomers: 0,
    totalRevenue: 0,
  };

  revenueChartData: ChartConfiguration<'line'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Monthly Revenue ($)',
        data: [],
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  revenueChartOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#ffffff',
        },
      },
    },
    scales: {
      x: {
        type: 'category',
        ticks: {
          color: '#ffffff',
        },
        grid: {
          color: '#374151',
        },
      },
      y: {
        type: 'linear',
        beginAtZero: true,
        ticks: {
          color: '#ffffff',
        },
        grid: {
          color: '#374151',
        },
      },
    },
  };
  bookingChartData: ChartConfiguration<'pie'>['data'] = {
    labels: ['Pending', 'Confirmed', 'Cancelled'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#facc15', '#22c55e', '#ef4444'],
        borderColor: '#111827',
        borderWidth: 2,
      },
    ],
  };

  bookingChartOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#ffffff',
        },
      },
    },
  };
  loadBookingStatus(): void {
    this.dashboardService.getBookingStatus().subscribe({
      next: (data) => {
        this.bookingChartData = {
          labels: ['Pending', 'Confirmed', 'Cancelled'],
          datasets: [
            {
              data: [data.pending, data.confirmed, data.cancelled],
              backgroundColor: ['#facc15', '#22c55e', '#ef4444'],
              borderColor: '#111827',
              borderWidth: 2,
            },
          ],
        };

        this.cdr.detectChanges();
        console.log('Booking Status API:', data);
      },
      error: (error) => {
        console.error('Error loading booking status:', error);
      },
    });
  }

  ngOnInit(): void {
    if (this.isAdmin) {
      this.loadStatistics();
      this.loadMonthlyRevenue();
      this.loadBookingStatus();
      this.loadPopularMovies();
    }
  }

  loadStatistics(): void {
    this.dashboardService.getStatistics().subscribe({
      next: (data) => {
        this.statistics = data;
        console.log('Dashboard Statistics:', data);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading statistics:', error);
      },
    });
  }

  loadMonthlyRevenue(): void {
    this.dashboardService.getMonthlyRevenue().subscribe({
      next: (data) => {
        console.log('Monthly Revenue API:', data);

        const monthNames = [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ];

        this.revenueChartData = {
          labels: data.map((item) => `${monthNames[item.month - 1]} ${item.year}`),
          datasets: [
            {
              label: 'Monthly Revenue ($)',
              data: data.map((item) => Number(item.totalRevenue)),
              borderColor: '#ef4444',
              backgroundColor: 'rgba(239, 68, 68, 0.2)',
              fill: true,
              tension: 0.4,
            },
          ],
        };

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading monthly revenue:', error);
      },
    });
  }
  popularMoviesChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Total Bookings',
        data: [],
        backgroundColor: '#ef4444',
      },
    ],
  };

  popularMoviesChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#ffffff',
        },
      },
    },
    scales: {
      x: {
        ticks: { color: '#ffffff' },
        grid: { color: '#374151' },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#ffffff' },
        grid: { color: '#374151' },
      },
    },
  };
  loadPopularMovies(): void {
    this.dashboardService.getPopularMovies().subscribe({
      next: (data) => {
        this.popularMoviesChartData = {
          labels: data.map((item) => item.movieTitle),
          datasets: [
            {
              label: 'Total Bookings',
              data: data.map((item) => Number(item.bookingCount)),
              backgroundColor: '#ef4444',
            },
          ],
        };

        this.cdr.detectChanges();
        console.log('Popular Movies API:', data);
      },
      error: (error) => {
        console.error('Error loading popular movies:', error);
      },
    });
  }
}
