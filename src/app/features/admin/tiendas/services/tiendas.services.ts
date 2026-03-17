import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { ApiErrorResponse, ApiResponse } from '../../../../core/models/api-response.model';
import { catchError } from 'rxjs/operators';
import { Tienda, TiendasResponse } from '../models/tienda.model';
import { HorarioTienda } from '../models/horario.model';

@Injectable({
    providedIn: 'root'
})
export class TiendasService {


    private apiUrl = `${environment.apiUrl}/admin/tiendas`;

    constructor(private http: HttpClient) { }

    listarTiendas(params: {
        page?: number;
        limit?: number;
        search?: string;
        estado?: number;
        sortBy?: string;
        sortOrder?: 'ASC' | 'DESC';
    }): Observable<TiendasResponse> {

        let httpParams = new HttpParams();

        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                httpParams = httpParams.set(key, value);
            }
        });

        return this.http.get<TiendasResponse>(this.apiUrl, {
            params: httpParams
        });
    }

    // obtener horarios
    obtenerTodosHorarios() {
        return this.http.get<ApiResponse<HorarioTienda[]>>(
            `${environment.apiUrl}/admin/horarios/dias`
        );
    }



    // obtener tienda por id
    // obtenerUsuario(id: number) {
    //     return this.http.get<ApiResponse<Usuario>>(
    //         `${this.apiUrl}/${id}`
    //     );
    // }


    // crear tienda
    crearTienda(data: FormData): Observable<ApiResponse<Tienda>> {
        return this.http.post<ApiResponse<Tienda>>(this.apiUrl, data)
            .pipe(
                catchError(this.handleError)
            );
    }

    // actualizar tienda
    // actualizar(id: number, data: FormData): Observable<ApiResponse<Usuario>> {
    //     return this.http.put<ApiResponse<Usuario>>(`${this.apiUrl}/${id}`, data)
    //         .pipe(
    //             catchError(this.handleError)
    //         );
    // }

    // eliminar tienda (soft delete)
    // eliminar(id: number): Observable<ApiResponse<void>> {
    //     return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`)
    //         .pipe(
    //             catchError(this.handleError)
    //         );
    // }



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
