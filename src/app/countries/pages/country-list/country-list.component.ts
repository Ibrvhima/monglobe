import { Component, OnInit, HostListener } from '@angular/core';
import { CountryService } from '../../services/country.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LoaderComponent } from '../../../shared/loader/loader.component';

@Component({
  selector: 'app-country-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoaderComponent],
  templateUrl: './country-list.component.html',
})
export class CountryListComponent implements OnInit {
  countries: any[] = [];
  loading = true;
  searchTerm = '';

  // Pagination
  currentPage = 1;
  pageSize = 12;
  innerWidth = window.innerWidth;

  constructor(private countryService: CountryService) {}

  ngOnInit(): void {
    this.updatePageSize();

    this.countryService.getAllCountries().subscribe({
      next: (data) => {
        this.countries = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  // 🔄 Resize
  @HostListener('window:resize')
  onResize() {
    this.innerWidth = window.innerWidth;
    this.updatePageSize();
  }

  private updatePageSize() {
    this.pageSize = this.innerWidth < 640 ? 10 : 12;
  }

  // 🔍 Recherche → reset page
  onSearchChange() {
    this.currentPage = 1;
  }

  // 🌍 Pays filtrés + paginés
  get filteredCountries() {
    const filtered = this.countries.filter(c =>
      c.name.common.toLowerCase().includes(this.searchTerm.toLowerCase())
    );

    return filtered.slice(
      (this.currentPage - 1) * this.pageSize,
      this.currentPage * this.pageSize
    );
  }

  totalPages(): number {
    const total = this.countries.filter(c =>
      c.name.common.toLowerCase().includes(this.searchTerm.toLowerCase())
    ).length;

    return Math.ceil(total / this.pageSize);
  }

  // ⭐ Pages visibles (max 5)
  get visiblePages(): number[] {
    const total = this.totalPages();
    const maxVisible = 5;
    const pages: number[] = [];

    let start = Math.max(1, this.currentPage - 2);
    let end = Math.min(total, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage = page;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
