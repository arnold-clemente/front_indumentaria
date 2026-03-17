// pregunta-form.component.ts
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
    selector: 'app-pregunta-form',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './pregunta-form.component.html',
})
export class PreguntaFormComponent implements OnInit {
    @Input() preguntaData: { index: number; pregunta: string; respuesta: string } | null = null;
    @Output() onSave = new EventEmitter<{ pregunta: string; respuesta: string }>();
    @Output() onCancel = new EventEmitter<void>();

    pregunta = '';
    respuesta = '';

    ngOnInit() {
        if (this.preguntaData) {
            this.pregunta = this.preguntaData.pregunta;
            this.respuesta = this.preguntaData.respuesta;
        }
    }

    guardar() {
        if (this.pregunta.trim() && this.respuesta.trim()) {
            this.onSave.emit({
                pregunta: this.pregunta,
                respuesta: this.respuesta
            });
        }
    }

    cancelar() {
        this.onCancel.emit();
    }
}