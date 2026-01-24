import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loader.component.html',
})
export class LoaderComponent {
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() text: string = '';
  @Input() fullScreen: boolean = false;

  get sizeClasses() {
    switch (this.size) {
      case 'small':
        return 'w-4 h-4';
      case 'medium':
        return 'w-8 h-8';
      case 'large':
        return 'w-12 h-12';
      default:
        return 'w-8 h-8';
    }
  }

  get containerClasses() {
    const base = 'flex flex-col items-center justify-center';
    if (this.fullScreen) {
      return `${base} fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-50`;
    }
    return base;
  }
}
