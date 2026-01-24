import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
})
export class LoginComponent {
  username = '';
  password = '';
  rememberMe = false;
  loading = false;

  constructor(private authService: AuthService, private router: Router) {}

  login(): void {
    if (!this.username.trim() || !this.password.trim()) {
      return;
    }
    this.loading = true;
    const ok = this.authService.login(this.username, this.password, this.rememberMe);
    this.loading = false;
    if (ok) {
      this.router.navigate(['/']);
    }
  }

  get canSubmit(): boolean {
    return this.username.trim().length > 0 && this.password.trim().length > 0 && !this.loading;
  }
}
