import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [RouterModule], // ← IMPORTANT pour routerLink
  templateUrl: './home.component.html',
})
export class HeroComponent {}
