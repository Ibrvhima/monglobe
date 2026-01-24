import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-20 right-4 z-[9999] w-[min(420px,calc(100vw-2rem))] space-y-2">
      <div
        *ngFor="let t of toastService.toasts$ | async"
        class="rounded-xl shadow-lg border p-4 bg-white/90 backdrop-blur flex items-start gap-3"
        [ngClass]="{
          'border-red-200': t.type === 'error',
          'border-green-200': t.type === 'success',
          'border-blue-200': t.type === 'info'
        }"
      >
        <div
          class="mt-0.5 w-2.5 h-2.5 rounded-full"
          [ngClass]="{
            'bg-red-500': t.type === 'error',
            'bg-green-500': t.type === 'success',
            'bg-blue-500': t.type === 'info'
          }"
        ></div>

        <div class="flex-1 text-sm text-gray-800">
          {{ t.message }}
        </div>

        <button
          type="button"
          class="text-gray-500 hover:text-gray-900 font-semibold"
          (click)="toastService.dismiss(t.id)"
          aria-label="Fermer"
        >
          ✕
        </button>
      </div>
    </div>
  `,
})
export class ToastContainerComponent {
  constructor(public toastService: ToastService) {}
}
