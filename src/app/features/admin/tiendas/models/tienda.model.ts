import { Pagination } from '../../../../core/models/pagination.model'

export interface TiendaRow {
    tienda_id: number;
    nombre: string | null; // nullable en la BD
    descripcion: string;
    logo: string | null;
    direccion: string;
    celular: string | null;
    telefono: string | null;
    correo: string | null;
    propietario: string; // nombre completo del propietario
    estado: number;
}

export interface TiendasResponse {
    data: TiendaRow[];
    pagination: Pagination;
}

export interface Tienda {
    tienda_id: number;
    nombre: string;
    usuario_id: number;
    descripcion: string;
    logo?: string | null;
    latitud?: number | null;
    longitud?: number | null;
    direccion: string;
    celular?: string | null;
    telefono?: string | null;
    correo?: string | null;
    creado_por: number;
    estado?: number;
    verificado?: number;
}
