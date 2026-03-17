import {Pagination} from '../../../../core/models/pagination.model'
export interface UsuarioRow {
  usuario_id: number;
  nombre_completo: string;
  ci: string;
  correo: string;
  avatar_url: string | null;
  usuario: string;
  rol: string;
  estado: number;
}

export interface UsuariosResponse {
  data: UsuarioRow[];
  pagination: Pagination;
}

export interface Usuario {
  usuario_id: number;
  nombres: string | null;
  paterno: string | null;
  materno: string | null;
  ci: string | null;
  correo: string;
  avatar_url: string | null;
  celular: string | null;
  estado: number;
  usuario: string;
  rol_id: number;
  rol_nombre: string;
  fecha_creacion: Date;
  fecha_modificacion: Date | null;
  creado_por: number;
  modificado_por: number;
}
