import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Usuario, UsuariosResponse } from '../models/user.model';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { ApiErrorResponse, ApiResponse } from '../../../../core/models/api-response.model';
import { RolUsu } from '../models/rol-usu.model';
import { catchError } from 'rxjs/operators'; 

@Injectable({
    providedIn: 'root'
})
export class UsersService {


    private apiUrl = `${environment.apiUrl}/admin/usuarios`;

    constructor(private http: HttpClient) { }

    listarUsuarios(params: {
        page?: number;
        limit?: number;
        search?: string;
        estado?: number;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
    }): Observable<UsuariosResponse> {

        let httpParams = new HttpParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                httpParams = httpParams.set(key, value);
            }
        });

        return this.http.get<UsuariosResponse>(this.apiUrl, {
            params: httpParams
        });
    }


    // obtener usuario por id
    obtenerUsuario(id: number) {
        return this.http.get<ApiResponse<Usuario>>(
            `${this.apiUrl}/${id}`
        );
    }

    // obtener roles
    obtenerRolesActivos() {
        return this.http.get<ApiResponse<RolUsu[]>>(
            `${environment.apiUrl}/admin/roles/activos`
        );
    }

    // crear usuario
    crear(data: FormData): Observable<ApiResponse<Usuario>> {
        return this.http.post<ApiResponse<Usuario>>(this.apiUrl, data)
            .pipe(
                catchError(this.handleError)
            );
    }

    // actualizar usuario
    actualizar(id: number, data: FormData): Observable<ApiResponse<Usuario>> {
        return this.http.put<ApiResponse<Usuario>>(`${this.apiUrl}/${id}`, data)
            .pipe(
                catchError(this.handleError)
            );
    }

    // eliminar usuario (soft delete)
    eliminar(id: number): Observable<ApiResponse<void>> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`)
            .pipe(
                catchError(this.handleError)
            );
    }

    // resetear password
    resetPassword(id: number): Observable<ApiResponse<void>> {
        return this.http.post<ApiResponse<void>>(`${this.apiUrl}/${id}/reset-password`, {})
            .pipe(
                catchError(this.handleError)
            );
    }

    // Manejo centralizado de errores
    private handleError(error: any): Observable<never> {
        console.error('API Error:', error);

        let errorResponse: ApiErrorResponse = {
            success: false,
            message: 'Error en la operación'
        };

        if (error.error) {
            // Si el backend envía errores de validación estructurados
            if (error.error.errors && Array.isArray(error.error.errors)) {
                errorResponse = {
                    success: false,
                    message: error.error.message || 'Error de validación',
                    errors: error.error.errors.map((err: any) => ({
                        field: err.field,
                        message: err.message
                    }))
                };
            }
            // Si es un error simple
            else if (error.error.message) {
                errorResponse.message = error.error.message;
            }
        }

        // Manejar errores HTTP específicos
        switch (error.status) {
            case 400:
                console.log('Error 400 - Bad Request:', errorResponse);
                break;
            case 401:
                errorResponse.message = 'No autorizado';
                break;
            case 403:
                errorResponse.message = 'No tiene permisos para realizar esta acción';
                break;
            case 404:
                errorResponse.message = 'Recurso no encontrado';
                break;
            case 500:
                errorResponse.message = 'Error interno del servidor';
                break;
        }

        return throwError(() => errorResponse);
    }
}
