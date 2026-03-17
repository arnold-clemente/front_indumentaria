export interface Preguntas {
    pregunta_id: number;
    tienda_id: number | null;
    pregunta: string | null;
    respuesta: string | null;
    estado: number;
}