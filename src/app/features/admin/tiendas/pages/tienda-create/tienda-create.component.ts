import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as L from 'leaflet';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-tienda-create',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tienda-create.component.html',
  styleUrls: ['./tienda-create.component.scss']
})
export class TiendaCreateComponent implements OnInit, OnDestroy {
  private map!: L.Map;
  private markerDefault!: L.Marker;
  private markerTemporal!: L.Marker;

  // Coordenadas de Buenos Aires
  private latBuenosAires = -34.603722;
  private lngBuenosAires = -58.381592;
  private zoom = 13;

  // Variables para el modal
  showModal = false;
  nuevaLat = 0;
  nuevaLng = 0;
  nuevaDescripcion = '';

  private readonly iconos = {
    tienda: '<i class="fa-solid fa-store" style="font-size: 32px; color: #2563eb;"></i>',
    ubicacion: '<i class="fa-solid fa-location-dot" style="font-size: 32px; color: #dc2626;"></i>',
    marcador: '<i class="fa-solid fa-map-pin" style="font-size: 32px; color: #059669;"></i>',
    edificio: '<i class="fa-solid fa-building" style="font-size: 32px; color: #7c3aed;"></i>',
    nuevo: '<i class="fa-solid fa-plus-circle" style="font-size: 32px; color: #eab308;"></i>'
  };

  ngOnInit(): void {
    this.initMap();
  }

  private initMap(): void {
    // Inicializar el mapa
    this.map = L.map('map').setView([this.latBuenosAires, this.lngBuenosAires], this.zoom);

    // Capa del mapa desde environment
    L.tileLayer(environment.urlMap, {
      attribution: 'Mapa'
    }).addTo(this.map);

    // Crear marcador por defecto cerca del punto inicial
    this.crearMarcadorDefault();

    // Evento click en el mapa
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.abrirModalParaNuevaUbicacion(e.latlng.lat, e.latlng.lng);
    });
  }

  private crearMarcadorDefault(): void {
    // Crear icono personalizado para el marcador por defecto
    const iconoDefault = L.divIcon({
      html: this.iconos.tienda,
      className: 'custom-store-icon default-marker',
      iconSize: [32, 32],
      popupAnchor: [0, -16]
    });

    // Punto cercano al centro (ligeramente desplazado)
    const latDefault = this.latBuenosAires + 0.002;
    const lngDefault = this.lngBuenosAires + 0.002;

    // Crear marcador arrastrable
    this.markerDefault = L.marker([latDefault, lngDefault], { 
      icon: iconoDefault,
      draggable: true 
    })
    .addTo(this.map)
    .bindPopup('Tienda por defecto (arrástrame para crear nueva)')
    .openPopup();

    // Evento cuando se arrastra el marcador
    this.markerDefault.on('dragend', (event) => {
      const position = event.target.getLatLng();
      this.abrirModalParaNuevaUbicacion(position.lat, position.lng);
    });
  }

  private abrirModalParaNuevaUbicacion(lat: number, lng: number): void {
    // Eliminar marcador temporal anterior si existe
    if (this.markerTemporal) {
      this.map.removeLayer(this.markerTemporal);
    }

    // Crear marcador temporal en la nueva ubicación
    const iconoTemporal = L.divIcon({
      html: this.iconos.nuevo,
      className: 'custom-store-icon temporal-marker',
      iconSize: [32, 32],
      popupAnchor: [0, -16]
    });

    this.markerTemporal = L.marker([lat, lng], { icon: iconoTemporal })
      .addTo(this.map)
      .bindPopup('Nueva ubicación (completa el formulario)')
      .openPopup();

    // Guardar coordenadas y abrir modal
    this.nuevaLat = lat;
    this.nuevaLng = lng;
    this.nuevaDescripcion = '';
    this.showModal = true;
  }

  guardarNuevaTienda(): void {
    if (!this.nuevaDescripcion.trim()) return;

    // Crear icono para la nueva tienda
    const iconoTienda = L.divIcon({
      html: this.iconos.tienda,
      className: 'custom-store-icon',
      iconSize: [32, 32],
      popupAnchor: [0, -16]
    });

    // Crear nuevo marcador permanente
    L.marker([this.nuevaLat, this.nuevaLng], { icon: iconoTienda })
      .addTo(this.map)
      .bindPopup(`
        <div style="text-align: center;">
          <strong>${this.nuevaDescripcion}</strong><br>
          <small>Lat: ${this.nuevaLat.toFixed(6)}</small><br>
          <small>Lng: ${this.nuevaLng.toFixed(6)}</small>
        </div>
      `)
      .openPopup();

    // Eliminar marcador temporal
    if (this.markerTemporal) {
      this.map.removeLayer(this.markerTemporal);
    }

    // Cerrar modal
    this.cerrarModal();
  }

  cerrarModal(): void {
    this.showModal = false;
    // Eliminar marcador temporal si se cancela
    if (this.markerTemporal) {
      this.map.removeLayer(this.markerTemporal);
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }
}