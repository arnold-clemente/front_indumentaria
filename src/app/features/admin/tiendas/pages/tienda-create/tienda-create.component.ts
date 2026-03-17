// tienda-create.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { FormBuilder, FormGroup, FormArray, Validators, FormControl } from '@angular/forms';
import * as L from 'leaflet';
import { environment } from '../../../../../../environments/environment';
import { TiendasService } from '../../services/tiendas.services';
import { HorarioTienda } from '../../models/horario.model';
import { Preguntas } from '../../models/preguntas.model';
import { ImageService } from '../../../../../core/services/image.service';
import { PreguntaFormComponent } from '../../components/pregunta-form/pregunta-form.component';

@Component({
  selector: 'app-tienda-create',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, PreguntaFormComponent],
  templateUrl: './tienda-create.component.html',
  styleUrls: ['./tienda-create.component.scss']
})
export class TiendaCreateComponent implements OnInit, OnDestroy {
  private map!: L.Map;
  private markerDefault!: L.Marker;
  private markerTemporal!: L.Marker;

  horarios: HorarioTienda[] = [];
  preguntas: Preguntas[] = [];

  // Coordenadas de Buenos Aires
  private latBuenosAires = -34.603722;
  private lngBuenosAires = -58.381592;
  private zoom = 13;

  loading = true;
  submitting = false;

  // Variables para el modal del mapa
  showMapModal = false;
  nuevaLat = 0;
  nuevaLng = 0;

  // Variables para el modal de preguntas
  showPreguntaModal = false;
  preguntaEditando: { index: number; pregunta: string; respuesta: string } | null = null;

  // Variables para el logo
  logoPreview: string | null = null;
  logoFile: File | null = null;

  private readonly iconos = {
    tienda: '<i class="fa-solid fa-store" style="font-size: 32px; color: #2563eb;"></i>',
    ubicacion: '<i class="fa-solid fa-location-dot" style="font-size: 32px; color: #dc2626;"></i>',
    marcador: '<i class="fa-solid fa-map-pin" style="font-size: 32px; color: #059669;"></i>',
    edificio: '<i class="fa-solid fa-building" style="font-size: 32px; color: #7c3aed;"></i>',
    nuevo: '<i class="fa-solid fa-plus-circle" style="font-size: 32px; color: #eab308;"></i>'
  };

  tiendaForm!: FormGroup;

  constructor(
    private tiendasService: TiendasService,
    private fb: FormBuilder,
    private imageService: ImageService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.initMap();
    this.cargarHorarios();
  }

  initForm() {
    this.tiendaForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      descripcion: ['', [Validators.required, Validators.maxLength(255)]],
      direccion: ['', [Validators.required, Validators.maxLength(255)]],
      latitud: [null, [Validators.required]],
      longitud: [null, [Validators.required]],
      celular: ['', [Validators.required, Validators.pattern('^[0-9]+$'), Validators.maxLength(20)]],
      telefono: ['', [Validators.pattern('^[0-9]+$'), Validators.maxLength(20)]],
      correo: ['', [Validators.required, Validators.email]],
      estado: [1],
      logo: [null],
      horarios: this.fb.array([], [Validators.required]),
      preguntas: this.fb.array([], [Validators.required])
    });
  }

  // Validador personalizado para checkboxes
  minSelectedCheckboxes(min = 1) {
    return (formArray: FormArray) => {
      const totalSelected = formArray.controls
        .map(control => control.value)
        .reduce((prev, next) => next ? prev + 1 : prev, 0);
      return totalSelected >= min ? null : { required: true };
    };
  }

  // Validador para array mínimo
  minLengthArray(min: number) {
    return (formArray: FormArray) => {
      return formArray.length >= min ? null : { minLength: true };
    };
  }

  // Getters para FormArrays
  get horariosArray() {
    return this.tiendaForm.get('horarios') as FormArray;
  }

  get preguntasArray() {
    return this.tiendaForm.get('preguntas') as FormArray;
  }

  cargarHorarios() {
    this.loading = true;
    this.tiendasService.obtenerTodosHorarios().subscribe({
      next: (resp) => {
        this.horarios = resp.data;
        this.crearControlesHorarios();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  crearControlesHorarios() {
    this.horarios.forEach((_, index) => {
      this.horariosArray.push(this.fb.control(false));
    });
  }

  private initMap(): void {
    // Inicializar el mapa
    this.map = L.map('map').setView([this.latBuenosAires, this.lngBuenosAires], this.zoom);

    // Capa del mapa desde environment
    L.tileLayer(environment.urlMap, {
      attribution: 'Mapa'
    }).addTo(this.map);

    // Crear marcador por defecto
    this.crearMarcadorDefault();

    // Evento click en el mapa
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.abrirModalParaNuevaUbicacion(e.latlng.lat, e.latlng.lng);
    });
  }

  private crearMarcadorDefault(): void {
    const iconoDefault = L.divIcon({
      html: this.iconos.tienda,
      className: 'custom-store-icon default-marker',
      iconSize: [32, 32],
      popupAnchor: [0, -16]
    });

    const latDefault = this.latBuenosAires + 0.002;
    const lngDefault = this.lngBuenosAires + 0.002;

    this.markerDefault = L.marker([latDefault, lngDefault], {
      icon: iconoDefault,
      draggable: true
    })
      .addTo(this.map)
      .bindPopup('Arrastra el marcador para seleccionar ubicación')
      .openPopup();

    this.markerDefault.on('dragend', (event) => {
      const position = event.target.getLatLng();
      this.seleccionarUbicacion(position.lat, position.lng);
    });
  }

  private abrirModalParaNuevaUbicacion(lat: number, lng: number): void {
    if (this.markerTemporal) {
      this.map.removeLayer(this.markerTemporal);
    }

    const iconoTemporal = L.divIcon({
      html: this.iconos.nuevo,
      className: 'custom-store-icon temporal-marker',
      iconSize: [32, 32],
      popupAnchor: [0, -16]
    });

    this.markerTemporal = L.marker([lat, lng], { icon: iconoTemporal })
      .addTo(this.map)
      .bindPopup('¿Quieres agregar una tienda aquí?')
      .openPopup();

    this.nuevaLat = lat;
    this.nuevaLng = lng;
    this.showMapModal = true;
  }

  seleccionarUbicacion(lat: number, lng: number): void {
    this.tiendaForm.patchValue({
      latitud: lat,
      longitud: lng
    });

    // Actualizar marcador permanente si existe
    if (this.markerDefault) {
      this.markerDefault.setLatLng([lat, lng]);
    }

    if (this.markerTemporal) {
      this.map.removeLayer(this.markerTemporal);
    }

    this.showMapModal = false;
  }

  // Métodos para preguntas
  abrirModalPregunta(index?: number) {
    if (index !== undefined) {
      const preguntaControl = this.preguntasArray.at(index);
      this.preguntaEditando = {
        index,
        pregunta: preguntaControl.value.pregunta,
        respuesta: preguntaControl.value.respuesta
      };
    } else {
      this.preguntaEditando = null;
    }
    this.showPreguntaModal = true;
  }

  guardarPregunta(preguntaData: { pregunta: string; respuesta: string }) {
    if (this.preguntaEditando !== null) {
      // Editar existente
      this.preguntasArray.at(this.preguntaEditando.index).patchValue(preguntaData);
    } else {
      // Agregar nueva
      this.preguntasArray.push(this.fb.group({
        pregunta: [preguntaData.pregunta, Validators.required],
        respuesta: [preguntaData.respuesta, Validators.required]
      }));
    }
    this.showPreguntaModal = false;
    this.preguntaEditando = null;
  }

  eliminarPregunta(index: number) {
    if (confirm('¿Estás seguro de eliminar esta pregunta?')) {
      this.preguntasArray.removeAt(index);
    }
  }

  // Métodos para logo
  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.logoFile = file;
      this.tiendaForm.patchValue({ logo: file });

      // Crear preview
      const reader = new FileReader();
      reader.onload = () => {
        this.logoPreview = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  eliminarLogo() {
    this.logoPreview = null;
    this.logoFile = null;
    this.tiendaForm.patchValue({ logo: null });
  }

  // Método para guardar tienda
  guardarTienda() {
    if (this.tiendaForm.invalid) {
      Object.keys(this.tiendaForm.controls).forEach(key => {
        const control = this.tiendaForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.submitting = true;

    // Preparar datos de horarios seleccionados
    const horariosSeleccionados = this.horarios
      .filter((_, index) => this.horariosArray.at(index).value)
      .map(h => h.horario_id);

    // Preparar datos del formulario
    const formData = new FormData();
    formData.append('nombre', this.tiendaForm.get('nombre')?.value);
    formData.append('descripcion', this.tiendaForm.get('descripcion')?.value);
    formData.append('direccion', this.tiendaForm.get('direccion')?.value);
    formData.append('latitud', this.tiendaForm.get('latitud')?.value);
    formData.append('longitud', this.tiendaForm.get('longitud')?.value);
    formData.append('celular', this.tiendaForm.get('celular')?.value);
    formData.append('telefono', this.tiendaForm.get('telefono')?.value || '');
    formData.append('correo', this.tiendaForm.get('correo')?.value);
    formData.append('estado', this.tiendaForm.get('estado')?.value);

    // Agregar horarios como JSON
    formData.append('horarios', JSON.stringify(horariosSeleccionados));

    // Agregar preguntas como JSON
    formData.append('preguntas', JSON.stringify(this.preguntasArray.value));

    // Agregar logo si existe
    if (this.logoFile) {
      formData.append('logo', this.logoFile);
    }

    // Enviar al backend
    this.tiendasService.crearTienda(formData).subscribe({
      next: (response) => {
        // Mostrar mensaje de éxito
        alert('Tienda creada exitosamente');
        // Redirigir o resetear formulario
        this.resetForm();
        this.submitting = false;
      },
      error: (error) => {
        console.error('Error al crear tienda:', error);
        alert('Error al crear la tienda');
        this.submitting = false;
      }
    });
  }

  resetForm() {
    this.tiendaForm.reset({
      estado: 1
    });
    this.logoPreview = null;
    this.logoFile = null;

    // Resetear arrays
    while (this.preguntasArray.length) {
      this.preguntasArray.removeAt(0);
    }

    this.horariosArray.clear();
    this.crearControlesHorarios();

    // Resetear marcador
    if (this.markerDefault) {
      this.markerDefault.setLatLng([this.latBuenosAires + 0.002, this.lngBuenosAires + 0.002]);
    }
  }

  cerrarModalMapa(): void {
    this.showMapModal = false;
    if (this.markerTemporal) {
      this.map.removeLayer(this.markerTemporal);
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  getHorarioControl(index: number): FormControl {
    return this.horariosArray.at(index) as FormControl;
  }
}