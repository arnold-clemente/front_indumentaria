import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Component } from '@angular/core';
import { CanDirective } from '../../../../../core/directives/can.directive';
import { TiendaRow } from '../../models/tienda.model';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';
import { TiendasService } from '../../services/tiendas.services';
import { ImageService } from '../../../../../core/services/image.service';
import { permisos } from '../../../../../core/static/permision';

@Component({
  selector: 'app-tiendas-list',
  imports: [CommonModule, CanDirective, RouterModule],
  templateUrl: './tiendas-list.component.html',
  styleUrl: './tiendas-list.component.scss'
})
export class TiendasListComponent {
  tiendas: TiendaRow[] = [];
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
  tiendaSeleccionado: number | null = null;
  permisos = permisos;

  constructor(
    private tiendasService: TiendasService,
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
      this.cargarTiendas();
    });
    this.cargarTiendas();
  }


  cargarTiendas() {
    this.loading = true;

    this.tiendasService.listarTiendas({
      page: this.page,
      limit: this.limit,
      search: this.search,
      sortBy: this.sortBy,
      sortOrder: this.sortOrder,
      estado: 1
    }).subscribe({
      next: (resp) => {
        this.tiendas = resp.data;
        this.total = resp.pagination.total;
        this.totalPages = resp.pagination.totalPages;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  ambiarPagina(p: number) {
    this.page = p;
    this.cargarTiendas();
  }

  buscar() {
    this.page = 1;
    this.cargarTiendas();
  }

  ordenar(col: string) {
    if (this.sortBy === col) {
      this.sortOrder = this.sortOrder === 'ASC' ? 'DESC' : 'ASC';
    } else {
      this.sortBy = col;
      this.sortOrder = 'ASC';
    }
    this.page = 1;
    this.cargarTiendas();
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
    this.cargarTiendas();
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

  cambiarPagina(p: number) {
    this.page = p;
    this.cargarTiendas();
  }

}
