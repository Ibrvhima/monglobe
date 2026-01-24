import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Search, X } from 'lucide-angular';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search-bar.component.html',
})
export class SearchBarComponent {
  @Input() placeholder: string = 'Rechercher...';
  @Input() initialValue: string = '';
  @Output() search = new EventEmitter<string>();
  @Output() clear = new EventEmitter<void>();

  searchQuery: string = '';
  isFocused: boolean = false;

  // Icônes Lucide
  icons = {
    search: Search,
    x: X
  };

  ngOnInit() {
    this.searchQuery = this.initialValue;
  }

  onSearch() {
    this.search.emit(this.searchQuery);
  }

  onClear() {
    this.searchQuery = '';
    this.clear.emit();
  }

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.onSearch();
    }
  }

  onFocus() {
    this.isFocused = true;
  }

  onBlur() {
    this.isFocused = false;
  }
}
