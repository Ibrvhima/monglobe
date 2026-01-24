import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { User, UserRole } from '../../models/user.model';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './users.component.html',
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  loading = false;

  // Form
  username = '';
  password = '';
  role: UserRole = 'user';

  constructor(private userService: UserService, private authService: AuthService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.users = this.userService.getAllUsers();
  }

  createOrUpdate(): void {
    if (!this.username.trim() || !this.password.trim()) return;

    try {
      const existing = this.userService.findByUsername(this.username);
      if (existing) {
        // Update
        this.userService.updateUser({ ...existing, password: this.password, role: this.role });
      } else {
        // Create
        this.userService.createUser({
          username: this.username,
          password: this.password,
          role: this.role,
          blocked: false,
        });
      }
      this.resetForm();
      this.loadUsers();
    } catch (e: any) {
      alert(e.message);
    }
  }

  edit(user: User): void {
    this.username = user.username;
    this.password = user.password;
    this.role = user.role;
  }

  delete(id: string): void {
    if (confirm('Supprimer cet utilisateur ?')) {
      try {
        this.userService.deleteUser(id);
        this.loadUsers();
      } catch (e: any) {
        alert(e.message);
      }
    }
  }

  toggleBlock(user: User): void {
    if (user.id === this.authService.currentUser()?.id) {
      alert('Tu ne peux pas te bloquer toi-même.');
      return;
    }
    if (user.blocked) {
      this.userService.unblockUser(user.id);
    } else {
      this.userService.blockUser(user.id);
    }
    this.loadUsers();
  }

  resetPassword(user: User): void {
    if (confirm(`Réinitialiser le mot de passe de ${user.username} ?`)) {
      this.authService.resetPassword(user.username);
    }
  }

  resetForm(): void {
    this.username = '';
    this.password = '';
    this.role = 'user';
  }

  get canSubmit(): boolean {
    return this.username.trim().length > 0 && this.password.trim().length > 0;
  }
}
