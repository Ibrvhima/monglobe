import { Injectable } from '@angular/core';
import { ToastService } from '../../shared/toast/toast.service';
import { User, UserRole } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly LS_USERS = 'users';

  constructor(private toast: ToastService) {}

  // ---------- CRUD ----------
  getAllUsers(): User[] {
    const raw = localStorage.getItem(this.LS_USERS);
    return raw ? JSON.parse(raw) : [];
  }

  findById(id: string): User | null {
    return this.getAllUsers().find((u) => u.id === id) ?? null;
  }

  findByUsername(username: string): User | null {
    return this.getAllUsers().find((u) => u.username === username) ?? null;
  }

  createUser(user: Omit<User, 'id'>): User {
    const users = this.getAllUsers();
    if (users.some((u) => u.username === user.username)) {
      throw new Error('Username already exists');
    }
    const newUser: User = { ...user, id: crypto.randomUUID() };
    users.push(newUser);
    this.save(users);
    this.toast.show('Utilisateur créé', 'success');
    return newUser;
  }

  updateUser(user: User): User {
    const users = this.getAllUsers();
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx === -1) throw new Error('User not found');
    users[idx] = user;
    this.save(users);
    this.toast.show('Utilisateur mis à jour', 'success');
    return user;
  }

  deleteUser(id: string): void {
    const users = this.getAllUsers();
    const filtered = users.filter((u) => u.id !== id);
    if (filtered.length === users.length) throw new Error('User not found');
    this.save(filtered);
    this.toast.show('Utilisateur supprimé', 'success');
  }

  // ---------- Block / Unblock ----------
  blockUser(id: string): void {
    const user = this.findById(id);
    if (!user) throw new Error('User not found');
    this.updateUser({ ...user, blocked: true });
    this.toast.show('Utilisateur bloqué', 'info');
  }

  unblockUser(id: string): void {
    const user = this.findById(id);
    if (!user) throw new Error('User not found');
    this.updateUser({ ...user, blocked: false });
    this.toast.show('Utilisateur débloqué', 'info');
  }

  // ---------- Utils ----------
  private save(users: User[]): void {
    localStorage.setItem(this.LS_USERS, JSON.stringify(users));
  }
}
