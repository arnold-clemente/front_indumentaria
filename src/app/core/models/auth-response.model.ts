export interface AuthResponse {
  user: {
    usuario_id: number;
    nombres: string;
    correo: string;
    usuario: string;
    ci: string;
    avatar_url: string;
  };
  roles: string[];
  permisos: string[];
  token: string;
}
