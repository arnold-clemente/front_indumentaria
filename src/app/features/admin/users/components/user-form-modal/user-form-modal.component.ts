import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Usuario } from '../../models/user.model';
import { RolUsu } from '../../models/rol-usu.model';
import { ValidationError } from '../../../../../core/models/api-response.model';
import { ImageService } from '../../../../../core/services/image.service';

@Component({
  selector: 'app-user-form-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-form-modal.component.html',
  styleUrl: './user-form-modal.component.scss'
})
export class UserFormModalComponent implements OnChanges {

  @Input() visible: boolean = false;
  @Input() mode: 'create' | 'edit' | 'view' = 'create';
  @Input() user: Usuario | null = null;
  @Input() roles: RolUsu[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  previewUrl: string | null = null;
  selectedFile: File | null = null;
  serverErrors: { [key: string]: string } = {};

  form!: FormGroup;

  constructor(private fb: FormBuilder, private imageService: ImageService) {
    this.initForm();

  }

  onEstadoChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.form.patchValue({
      estado: input.checked ? 1 : 0
    });
  }

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      this.selectedFile = null;
      this.previewUrl = null;
      return;
    }

    const file = input.files[0];

    // Validación básica
    if (!file.type.startsWith('image/')) {
      alert('Solo se permiten imágenes');
      input.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('La imagen no debe superar 2MB');
      input.value = '';
      return;
    }

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['visible'] && this.visible) {
      this.resetFormState();
    }
    if (changes['user'] && this.user) {
      // Patch values first
      this.form.patchValue(this.user);

      if (this.user.avatar_url) {
        this.previewUrl = this.imageService.getImageUrl(this.user.avatar_url);
      } else {
        this.previewUrl = null;
      }

      // Then handle disabled state based on mode
      this.updateFormDisabledState();
    }

    if (changes['mode']) {
      if (this.mode === 'create') {
        this.form.reset({
          estado: 1,
          rol_id: ''
        });
        this.previewUrl = null;
        this.selectedFile = null;
      }

      // Update disabled state when mode changes
      this.updateFormDisabledState();
    }
  }

  private updateFormDisabledState() {
    if (this.mode === 'view') {
      // Disable all controls except estado switch
      Object.keys(this.form.controls).forEach(key => {
        if (key !== 'estado') {
          this.form.get(key)?.disable();
        }
      });
    } else {
      // Enable all controls
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.enable();
      });
    }
  }

  initForm() {
    this.form = this.fb.group({
      nombres: ['', [Validators.required, Validators.maxLength(50)]],
      paterno: ['', [Validators.maxLength(50)]],
      materno: ['', [Validators.maxLength(50)]],
      ci: ['', [Validators.required, Validators.maxLength(12)]],
      correo: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
      celular: ['', [Validators.required, Validators.maxLength(25)]],
      usuario: ['', [Validators.required, Validators.maxLength(100)]],
      rol_id: ['', Validators.required],
      estado: [1],
      avatar: [null]
    });
  }

  // Método para establecer errores de validación del servidor
  setValidationErrors(errors: ValidationError[]) {
    this.serverErrors = {};

    errors.forEach(error => {
      this.serverErrors[error.field] = error.message;

      // Marcar el control como tocado para mostrar el error
      const control = this.form.get(error.field);
      if (control) {
        control.markAsTouched();
        control.setErrors({ ...control.errors, serverError: error.message });
      }
    });

    // Scroll al primer campo con error
    const firstErrorField = errors[0]?.field;
    if (firstErrorField) {
      const element = document.querySelector(`[formControlName="${firstErrorField}"]`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }

  // NUEVO: Método para obtener mensajes de error
  getErrorMessage(controlName: string): string | null {
    const control = this.form.get(controlName);

    // Prioridad: errores del servidor
    if (this.serverErrors[controlName]) {
      return this.serverErrors[controlName];
    }

    // Errores de validación del cliente
    if (control?.touched && control?.errors) {
      if (control.errors['required']) {
        return 'Campo obligatorio';
      }
      if (control.errors['email']) {
        return 'Correo electrónico inválido';
      }
      if (control.errors['maxlength']) {
        return `Máximo ${control.errors['maxlength'].requiredLength} caracteres`;
      }
      if (control.errors['minlength']) {
        return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
      }
    }

    return null;
  }

  // NUEVO: Método para limpiar errores del servidor cuando el usuario escribe
  clearFieldError(controlName: string) {
    delete this.serverErrors[controlName];
    const control = this.form.get(controlName);
    if (control?.errors?.['serverError']) {
      const { serverError, ...otherErrors } = control.errors;
      control.setErrors(Object.keys(otherErrors).length ? otherErrors : null);
    }
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();

      // Scroll al primer error
      const firstInvalid = document.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    const formData = new FormData();

    Object.keys(this.form.value).forEach(key => {
      if (key === 'avatar') return;
      const value = this.form.value[key];
      if (value !== null && value !== undefined && value !== '') {
        // Si es número, convertir a string
        if (typeof value === 'number') {
          formData.append(key, value.toString());
        } else {
          formData.append(key, value);
        }
      }
    });

    if (this.selectedFile) {
      formData.append('avatar', this.selectedFile);
    } else {
      console.log('ℹ️ No hay archivo seleccionado');
    }

    this.save.emit(formData);
  }

  cerrar() {
    this.close.emit();
  }

  get f() {
    return this.form.controls;
  }

  // Helper para verificar si un control debe estar deshabilitado
  isControlDisabled(controlName: string): boolean {
    return this.mode === 'view' && controlName !== 'estado';
  }


  resetFormState() {

    this.serverErrors = {};

    this.form.reset({
      nombres: '',
      paterno: '',
      materno: '',
      ci: '',
      correo: '',
      celular: '',
      usuario: '',
      rol_id: '',
      estado: 1,
      avatar: null
    });

    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.form.updateValueAndValidity();

    this.previewUrl = null;
    this.selectedFile = null;
  }
}