import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, interval, takeUntil } from 'rxjs';
import { ToastService } from '../../shared/toast/toast.service';
import { User, AuthState, UserRole } from '../models/user.model';
import { UserService } from '../services/user.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly LS_AUTH = 'auth';
  private readonly LS_USERS = 'users';
  private readonly INACTIVITY_TIMEOUT = 15 * 60 * 1000; // 15 min
  private readonly CHECK_INTERVAL = 5000; // 5s

  private destroy$ = new BehaviorSubject<void>(void 0);

  private authStateSubject = new BehaviorSubject<AuthState | null>(null);
  readonly authState$ = this.authStateSubject.asObservable();

  readonly isLoggedIn = signal(false);
  readonly currentUser = signal<User | null>(null);

  constructor(
    private router: Router,
    private userService: UserService,
    private toast: ToastService
  ) {
    this.bootstrapAdmin();
    this.restoreSession();
    this.startHeartbeat();
    this.listenStorageEvents();
  }

  // ---------- Bootstrap ----------
  private bootstrapAdmin(): void {
    const users = this.userService.getAllUsers();
    if (!users.some((u: User) => u.role === 'admin')) {
      const admin: User = {
        id: crypto.randomUUID(),
        username: 'admin',
        password: 'admin',
        role: 'admin',
        blocked: false,
      };
      this.userService.createUser(admin);
    }
  }

  // ---------- Login / Logout ----------
  login(username: string, password: string, rememberMe = false): boolean {
    const user = this.userService.findByUsername(username);
    if (!user || user.password !== password) {
      this.toast.show('Identifiants invalides', 'error');
      return false;
    }
    if (user.blocked) {
      this.toast.show('Utilisateur bloqué', 'error');
      return false;
    }

    const authState: AuthState = {
      user,
      lastActivity: Date.now(),
      rememberMe,
    };
    localStorage.setItem(this.LS_AUTH, JSON.stringify(authState));
    this.authStateSubject.next(authState);
    this.isLoggedIn.set(true);
    this.currentUser.set(user);
    this.toast.show(`Bienvenue ${user.username}`, 'success');
    this.router.navigate(['/']);
    return true;
  }

  logout(): void {
    localStorage.removeItem(this.LS_AUTH);
    this.authStateSubject.next(null);
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    this.toast.show('Déconnecté', 'info');
    this.router.navigate(['/login']);
  }

  resetPassword(username: string): boolean {
    const user = this.userService.findByUsername(username);
    if (!user) {
      this.toast.show('Utilisateur introuvable', 'error');
      return false;
    }
    const newPassword = username + '123';
    this.userService.updateUser({ ...user, password: newPassword });
    this.toast.show(`Nouveau mot de passe : ${newPassword}`, 'info');
    return true;
  }

  // ---------- Session ----------
  private restoreSession(): void {
    const raw = localStorage.getItem(this.LS_AUTH);
    if (!raw) return;

    try {
      const authState: AuthState = JSON.parse(raw);
      if (!authState.user) {
        this.logout();
        return;
      }
      const user = this.userService.findById(authState.user.id);
      if (!user || user.blocked) {
        this.logout();
        return;
      }

      this.authStateSubject.next({ ...authState, user });
      this.isLoggedIn.set(true);
      this.currentUser.set(user);
    } catch {
      this.logout();
    }
  }

  // ---------- Heartbeat / Inactivity ----------
  private startHeartbeat(): void {
    interval(this.CHECK_INTERVAL)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkSession();
      });
  }

  private checkSession(): void {
    const auth = this.authStateSubject.value;
    if (!auth || !auth.user) return;

    // Si rememberMe, pas de timeout inactivité
    if (auth.rememberMe) {
      this.authStateSubject.next({ ...auth, lastActivity: Date.now() });
      return;
    }

    const elapsed = Date.now() - auth.lastActivity;
    if (elapsed > this.INACTIVITY_TIMEOUT) {
      this.toast.show('Session expirée (inactivité)', 'info');
      this.logout();
      return;
    }

    // Rafraîchir lastActivity
    this.authStateSubject.next({ ...auth, lastActivity: Date.now() });
  }

  // ---------- Multi-onglets ----------
  private listenStorageEvents(): void {
    window.addEventListener('storage', (e) => {
      if (e.key === this.LS_AUTH) {
        const raw = e.newValue;
        if (!raw) {
          this.isLoggedIn.set(false);
          this.currentUser.set(null);
          this.authStateSubject.next(null);
          return;
        }
        try {
          const authState: AuthState = JSON.parse(raw);
          if (!authState.user) {
            this.logout();
            return;
          }
          const user = this.userService.findById(authState.user.id);
          if (!user || user.blocked) {
            this.logout();
            return;
          }
          this.authStateSubject.next({ ...authState, user });
          this.isLoggedIn.set(true);
          this.currentUser.set(user);
        } catch {
          this.logout();
        }
      }
    });
  }

  // ---------- Utils ----------
  hasRole(role: UserRole): boolean {
    return this.currentUser()?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('admin');
  }

  // ---------- Cleanup ----------
  destroy(): void {
    this.destroy$.next(void 0);
    this.destroy$.complete();
  }
}
