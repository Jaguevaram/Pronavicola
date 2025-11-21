export enum Role {
    OFICIAL = "Oficial",
    SUPERVISOR = "Supervisor",
    JEFE_PCP = "Jefe PCP"
}

export enum Post {
    PORTERIA = "Portería",
    ARCO_DESINFECCION = "Arco de Desinfección",
    NUCLEO_01 = "Núcleo 01",
    NUCLEO_02 = "Núcleo 02",
    NUCLEO_03 = "Núcleo 03",
    NUCLEO_04 = "Núcleo 04",
    NUCLEO_05 = "Núcleo 05",
    NUCLEO_06 = "Núcleo 06",
    MANANTIAL = "Manantial",
    RECORRIDA = "Recorrida",
    SUPERVISOR = "Supervisor",
    CUADRA = "Cuadra de Vigilancia",
    OTRO = "Otro"
}

export interface Official {
    id: string;
    fullName: string;
    cedula: string;
    role: Role;
    post: Post;
    isActive: boolean;
    entryDate: string;
    photoUrl?: string;
}

export interface OfficialLog {
    id: string;
    officialId: string;
    timestamp: string;
    changeType: 'Creación' | 'Puesto' | 'Rol' | 'Estatus' | 'Información';
    description: string;
    previousValue?: string;
    newValue?: string;
}

export interface ChecklistItem {
    id: number;
    question: string;
    category: 'Bioseguridad' | 'Operativo' | 'Reporte' | 'Activos';
}

export interface InductionResponse {
    questionId: number;
    value: 'Si' | 'No' | 'NA';
    observation: string;
    evidenceUrl?: string;
}

export interface InductionRecord {
    id: string;
    date: string;
    inspectorName: string;
    officialId: string;
    officialName: string; // Denormalized for easier CSV export
    post: Post;
    responses: InductionResponse[];
    score: number; // Percentage 0-100
    status: 'Completada' | 'Pendiente';
    week: string; // YYYY-W##
}

export const CHECKLIST_QUESTIONS: ChecklistItem[] = [
    { id: 1, question: "Respeto obligatorio a normas de bioseguridad (ingreso, duchado, vestimenta)", category: "Bioseguridad" },
    { id: 2, question: "Correcto uso y llenado de planillas/libros de control", category: "Operativo" },
    { id: 3, question: "Reporte de novedades en sistema de rondas (cada 2h día / 1h noche)", category: "Reporte" },
    { id: 4, question: "Uso correcto del radio portátil (tono claro, sin vocabulario inapropiado)", category: "Operativo" },
    { id: 5, question: "Recorridos periódicos efectivos en el puesto asignado", category: "Operativo" },
    { id: 6, question: "Revisión constante de personas y vehículos", category: "Operativo" },
    { id: 7, question: "Declaración de equipos/herramientas de visitantes y colaboradores", category: "Activos" },
    { id: 8, question: "Cumplimiento de protocolos de ingreso/egreso de vehículos (arco, barrera)", category: "Bioseguridad" },
    { id: 9, question: "Reporte inmediato de anomalías al supervisor o PCP de guardia", category: "Reporte" },
    { id: 10, question: "Detección y reporte de condiciones vulnerables/sub estándar", category: "Reporte" }
];