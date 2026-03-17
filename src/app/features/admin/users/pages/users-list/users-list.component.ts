import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Usuario, UsuarioRow } from '../../models/user.model';
import { UsersService } from '../../services/users.service';
import { debounceTime, distinctUntilChanged, Subject, takeUntil, forkJoin } from 'rxjs';
import { ImageService } from '../../../../../core/services/image.service';
import { UserFormModalComponent } from '../../components/user-form-modal/user-form-modal.component';
import { RolUsu } from '../../models/rol-usu.model';
import { ApiErrorResponse } from '../../../../../core/models/api-response.model';
import Swal from 'sweetalert2'
import { permisos } from '../../../../../core/static/permision';
import { CanDirective } from '../../../../../core/directives/can.directive';


@Component({
  standalone: true,
  selector: 'app-users-list',
  imports: [CommonModule, CanDirective, UserFormModalComponent],
  templateUrl: './users-list.component.html',
  styleUrl: './users-list.component.scss'
})

export class UsersListComponent implements OnInit, OnDestroy {
  usuarios: UsuarioRow[] = [];
  loading = false;

  page = 1;
  limit = 10;
  total = 0;
  totalPages = 0;

  search = '';
  sortBy = 'usuario_id';
  sortOrder: 'ASC' | 'DESC' = 'ASC';
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  // acciones de crear y editar 
  usuarioSeleccionado: Usuario | null = null;
  // abrir modales 
  mostrarModalCrear = false;
  mostrarModalEditar = false;
  mostrarModalView = false;
  // para los botones de opciones 
  roles: RolUsu[] = [];
  modalMode: 'create' | 'edit' | 'view' = 'create';
  permisos = permisos;

  // Referencia al componente hijo para pasar errores
  @ViewChild(UserFormModalComponent) formModal!: UserFormModalComponent;


  constructor(
    private usersService: UsersService,
    public imageService: ImageService
  ) { }

  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(1000),          // espera 1000ms
      distinctUntilChanged(),     // evita repetir mismo valor
      takeUntil(this.destroy$)
    ).subscribe(value => {
      this.search = value;
      this.page = 1;
      this.cargarUsuarios();
    });
    this.cargarUsuarios();
  }

  // listar usuarios 

  cargarUsuarios() {
    this.loading = true;

    this.usersService.listarUsuarios({
      page: this.page,
      limit: this.limit,
      search: this.search,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
      estado: 1
    }).subscribe({
      next: (resp) => {
        this.usuarios = resp.data;
        this.total = resp.pagination.total;
        this.totalPages = resp.pagination.totalPages;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  abrirVer(usuario: UsuarioRow) {
    this.modalMode = 'view';
    this.usuarioSeleccionado = null;
    this.loading = true;

    this.usersService.obtenerUsuario(usuario.usuario_id)
      .subscribe({
        next: (resp) => {
          this.usuarioSeleccionado = resp.data;
          this.mostrarModalView = true;
        },
        error: (err) => {
          console.error(err);
        },
        complete: () => {
          this.loading = false;
        }
      });
  }

  abrirCrear() {
    this.modalMode = 'create';
    this.usuarioSeleccionado = null;
    this.loading = true;

    this.usersService.obtenerRolesActivos()
      .subscribe({
        next: (resp) => {
          this.roles = resp.data;
          this.mostrarModalCrear = true;
        },
        error: (err) => {
          console.error(err);
        },
        complete: () => {
          this.loading = false;
        }
      });
  }

  cerrarModal() {
    this.mostrarModalCrear = false;
    this.mostrarModalEditar = false;
    this.mostrarModalView = false;
    this.usuarioSeleccionado = null;
  }

  abrirEditar(usuario: UsuarioRow) {

    this.modalMode = 'edit';
    this.loading = true;
    console.log(usuario.usuario_id);

    forkJoin({
      rolesResp: this.usersService.obtenerRolesActivos(),
      userResp: this.usersService.obtenerUsuario(usuario.usuario_id)
    }).subscribe({
      next: ({ rolesResp, userResp }) => {
        this.roles = rolesResp.data;
        this.usuarioSeleccionado = userResp.data;
        this.mostrarModalEditar = true;
      },
      error: (err) => {
        console.error(err);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }


  guardarUsuario(data: FormData) {
    console.log('A. Recibido en guardarUsuario');

    // Mostrar contenido de FormData recibido
    console.log('B. Contenido de FormData recibido:');
    data.forEach((value, key) => {
      console.log(`   ${key}:`, value);
    });

    this.loading = true;

    if (this.modalMode === 'create') {
      console.log('C. Modo CREATE - llamando al servicio');

      this.usersService.crear(data).subscribe({
        next: (resp) => {
          console.log('D. Respuesta exitosa:', resp);
          this.loading = false;
          this.mostrarModalCrear = false;
          this.mostrarExito('Usuario creado', 'El usuario se ha creado correctamente');
          this.cargarUsuarios();
        },
        error: (error: ApiErrorResponse) => {
          console.log('E. Error en creación:', error);
          this.loading = false;
          if (error.errors && this.formModal) {
            console.log('F. Errores de validación:', error.errors);
            this.formModal.setValidationErrors(error.errors);
          } else {
            this.mostrarError('Error al crear usuario', error.message);
          }
        }
      });
    }

    if (this.modalMode === 'edit' && this.usuarioSeleccionado) {
      console.log('G. Modo EDIT - llamando al servicio');

      this.usersService.actualizar(this.usuarioSeleccionado.usuario_id, data).subscribe({
        next: (resp) => {
          console.log('H. Respuesta exitosa:', resp);
          this.loading = false;
          this.mostrarModalEditar = false;
          this.usuarioSeleccionado = null;
          this.mostrarExito('Usuario actualizado', 'El usuario se ha actualizado correctamente');
          this.cargarUsuarios();
        },
        error: (error: ApiErrorResponse) => {
          console.log('I. Error en actualización:', error);
          this.loading = false;
          if (error.errors && this.formModal) {
            console.log('J. Errores de validación:', error.errors);
            this.formModal.setValidationErrors(error.errors);
          } else {
            this.mostrarError('Error al actualizar usuario', error.message);
          }
        }
      });
    }
  }



  cambiarPassword(usuario: UsuarioRow) {
    const swalWithBootstrapButtons = Swal.mixin({
      customClass: {
        confirmButton: 'btn btn-primary me-2',
        cancelButton: 'btn btn-danger'
      },
      buttonsStyling: false
    });

    swalWithBootstrapButtons.fire({
      title: '¿Restablecer contraseña?',
      text: `Esta acción generará una nueva contraseña para ${usuario.nombre_completo}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: '<i class="fa-solid fa-key me-1"></i>Restablecer',
      cancelButtonText: '<i class="fa-solid fa-times me-1"></i>Cancelar',
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;

        this.usersService.resetPassword(usuario.usuario_id).subscribe({
          next: (resp) => {
            this.loading = false;
            swalWithBootstrapButtons.fire({
              icon: 'success',
              title: '¡Restablecido!',
              text: `La contraseña de ${usuario.nombre_completo} ha sido restablecida`,
              timer: 2000,
              showConfirmButton: false
            });
          },
          error: (error) => {
            this.loading = false;
            swalWithBootstrapButtons.fire({
              icon: 'error',
              title: 'Error',
              text: error.message || 'No se pudo restablecer la contraseña'
            });
          }
        });
      }
    });
  }

  eliminar(usuario: UsuarioRow) {
    Swal.fire({
      title: '¿Confirmar eliminación?',
      text: `¿Estás seguro de eliminar a ${usuario.nombre_completo}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.loading = true;

        this.usersService.eliminar(usuario.usuario_id).subscribe({
          next: () => {
            this.loading = false;
            Swal.fire({
              icon: 'success',
              title: '¡Eliminado!',
              text: 'El usuario ha sido eliminado correctamente',
              timer: 2000,
              showConfirmButton: false
            });
            this.cargarUsuarios();
          },
          error: (error) => {
            this.loading = false;
            Swal.fire({
              icon: 'error',
              title: 'Error',
              text: error.message || 'No se pudo eliminar el usuario'
            });
          }
        });
      }
    });
  }

  cambiarPagina(p: number) {
    this.page = p;
    this.cargarUsuarios();
  }

  buscar() {
    this.page = 1;
    this.cargarUsuarios();
  }

  ordenar(col: string) {
    if (this.sortBy === col) {
      this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    } else {
      this.sortBy = col;
      this.sortOrder = 'ASC';
    }
    this.page = 1;
    this.cargarUsuarios();
  }

  get visiblePages(): number[] {

    const maxVisible = 5;

    let start = Math.max(this.page - 2, 1);
    let end = start + maxVisible - 1;

    if (end > this.totalPages) {
      end = this.totalPages;
      start = Math.max(end - maxVisible + 1, 1);
    }

    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchSubject.next(value);
  }

  cambiarLimit(event: Event) {
    const value = Number((event.target as HTMLSelectElement).value);
    this.limit = value;
    this.page = 1;
    this.cargarUsuarios();
  }

  get fromRecord(): number {
    if (this.total === 0) return 0;
    return (this.page - 1) * this.limit + 1;
  }

  get toRecord(): number {
    return Math.min(this.page * this.limit, this.total);
  }

  isSorted(columna: string): boolean {
    return this.sortBy === columna;
  }

  isAsc(columna: string): boolean {
    return this.sortBy === columna && this.sortOrder === 'ASC';
  }

  isDesc(columna: string): boolean {
    return this.sortBy === columna && this.sortOrder === 'DESC';
  }

  private mostrarExito(titulo: string, mensaje: string) {
    Swal.fire({
      icon: 'success',
      title: titulo,
      text: mensaje,
      timer: 3000,
      showConfirmButton: false
    });
  }

  private mostrarError(titulo: string, mensaje: string) {
    Swal.fire({
      icon: 'error',
      title: titulo,
      text: mensaje
    });
  }

}
