// core/services/auth.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { AuthResponse } from '../models/auth-response.model';

@Injectable({
    providedIn: 'root'
})

export class AuthService {
    private currentUser: any = null;
    private roles: string[] = [];
    private permisos: string[] = [];

    private apiUrl = `${environment.apiUrl}/auth`;

    constructor(private http: HttpClient) { }

    login(login: string, password: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
            login,
            password
        }).pipe(
            tap(response => {
                this.saveSession(response);
            })
        );
    }

    private saveSession(data: AuthResponse) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('roles', JSON.stringify(data.roles));
        localStorage.setItem('permisos', JSON.stringify(data.permisos));

        this.currentUser = data.user;
        this.roles = data.roles;
        this.permisos = data.permisos;
    }

    loadSession() {
        const user = localStorage.getItem('user');
        const roles = localStorage.getItem('roles');
        const permisos = localStorage.getItem('permisos');

        if (user) this.currentUser = JSON.parse(user);
        if (roles) this.roles = JSON.parse(roles);
        if (permisos) this.permisos = JSON.parse(permisos);
    }

    logout() {
        localStorage.clear();
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    isAuthenticated(): boolean {
        return !!this.getToken();
    }

    getPermissions(): string[] {
        const permisos = localStorage.getItem('permisos');
        return permisos ? JSON.parse(permisos) : [];
    }

    hasPermission(permission: string): boolean {
        return this.getPermissions().includes(permission);
    }
}
