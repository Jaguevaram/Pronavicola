
import React, { useState, useEffect } from 'react';
import { FileText, Volume2, Download, StopCircle, BookOpen } from 'lucide-react';

const GUIDE_CONTENT = `MANUAL DE USUARIO - SISTEMA DE VIGILANCIA PUROLOMO (PCP)
Versión 1.0

1. INTRODUCCIÓN
El Sistema de Vigilancia Purolomo es una herramienta digital integral diseñada para optimizar el control, seguimiento y auditoría de los procesos de seguridad en las instalaciones de Granja Pronavícola. Este sistema permite digitalizar las inducciones, gestionar la base de datos de oficiales y generar reportes estadísticos en tiempo real.

2. NAVEGACIÓN GENERAL
El sistema cuenta con una barra lateral de navegación (menú principal) con las siguientes opciones:
- Tablero de Control: Vista general de estadísticas y métricas.
- Personal Oficial: Gestión de la base de datos de vigilantes y supervisores.
- Reportes y Auditoría: Consulta histórica y exportación de datos.
- Nueva Inducción: Acceso directo al formulario de evaluación.

3. MÓDULO: GESTIÓN DE PERSONAL
Este módulo permite administrar la información de los oficiales de seguridad.

3.1. Registrar Nuevo Oficial
1. Haga clic en el botón "Nuevo Oficial" ubicado en la esquina superior derecha.
2. Complete el formulario con: Nombre Completo, Cédula, Cargo (Oficial/Supervisor) y Puesto Asignado.
3. Carga de Foto: Haga clic en el icono de usuario para subir una fotografía del oficial.
4. Estado: Asegúrese de que la casilla "Oficial Activo" esté marcada.
5. Haga clic en "Guardar".

3.2. Editar y Gestionar Historial
- Editar: Use el icono del lápiz en la tarjeta del oficial para modificar datos o subir una nueva foto.
- Historial: Haga clic en el icono del reloj para ver la bitácora de cambios (ej. cambios de puesto o estatus).
- Filtros: Utilice la barra superior para buscar por nombre o filtrar entre personal Activo/Inactivo.

4. MÓDULO: NUEVA INDUCCIÓN (CHECKLIST)
Este es el núcleo operativo para realizar las evaluaciones de rutina.

4.1. Datos Generales
1. Ingrese el nombre del Inspector PCP responsable.
2. Seleccione al Oficial de Seguridad de la lista desplegable (solo aparecen oficiales activos).
3. El sistema cargará automáticamente la cédula y puesto del oficial.

4.2. Llenado del Checklist
El formulario consta de 10 puntos de control divididos en categorías (Bioseguridad, Operativo, Reporte, Activos). Para cada punto:
- Seleccione "Sí": Si se cumple el procedimiento. Puede añadir una observación opcional.
- Seleccione "No": Si existe una desviación. Es OBLIGATORIO describir la falla en el campo de texto que aparecerá.
- Seleccione "N/A": Si el punto no aplica al puesto actual.

4.3. Evidencia Fotográfica
Para cada pregunta, puede adjuntar una evidencia:
1. Haga clic en el recuadro "Adjuntar Foto".
2. Seleccione la imagen desde su dispositivo.
3. Una vista previa aparecerá. Puede eliminarla pulsando la "X" roja sobre la imagen.

4.4. Finalización
El sistema calcula automáticamente el puntaje (0-100%). Haga clic en "Guardar Registro" para almacenar la inducción.

5. MÓDULO: REPORTES Y AUDITORÍA
Permite visualizar y exportar la data histórica.

5.1. Filtros
Utilice los selectores superiores para filtrar la tabla por "Semana" o "Puesto".

5.2. Exportación
Haga clic en el botón "Exportar Excel/CSV". El sistema generará un archivo compatible con Excel que incluye: Fechas, Inspector, Oficial, Puntajes y el detalle de las desviaciones encontradas.

6. TABLERO DE CONTROL (DASHBOARD)
Ofrece una visión macro del desempeño:
- Tarjetas Superiores: Resumen de totales, promedio global y alertas de bajo rendimiento (<75%).
- Gráficas: Tendencia de cumplimiento en el tiempo y desglose por puesto.
- Actividad Reciente: Listado cronológico de las últimas evaluaciones.

---
Departamento de Seguridad PCP - Purolomo
`;

const UserGuide: React.FC = () => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

    useEffect(() => {
        // Cleanup on unmount
        return () => {
            window.speechSynthesis.cancel();
        };
    }, []);

    const handleDownloadText = () => {
        const element = document.createElement("a");
        const file = new Blob([GUIDE_CONTENT], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = "Manual_Usuario_PCP.txt";
        document.body.appendChild(element);
        element.click();
        document.body.removeChild(element);
    };

    const handleSpeak = () => {
        if (isSpeaking) {
            window.speechSynthesis.cancel();
            setIsSpeaking(false);
            return;
        }

        const newUtterance = new SpeechSynthesisUtterance(GUIDE_CONTENT);
        newUtterance.lang = 'es-ES';
        newUtterance.rate = 1.0;
        
        newUtterance.onend = () => {
            setIsSpeaking(false);
        };

        newUtterance.onerror = () => {
            setIsSpeaking(false);
            alert("Hubo un error al intentar reproducir el audio. Su navegador podría no soportarlo.");
        };

        setUtterance(newUtterance);
        window.speechSynthesis.speak(newUtterance);
        setIsSpeaking(true);
    };

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <BookOpen className="w-8 h-8 text-brand-500" />
                        Manual de Usuario
                    </h2>
                    <p className="text-gray-400 text-sm mt-1">Guía metodológica de uso y operación del sistema.</p>
                </div>
                
                <div className="flex gap-3">
                    <button 
                        onClick={handleSpeak}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors font-medium ${
                            isSpeaking 
                            ? 'bg-red-600 hover:bg-red-500 text-white' 
                            : 'bg-dark-700 hover:bg-dark-600 text-brand-400'
                        }`}
                    >
                        {isSpeaking ? <StopCircle className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        {isSpeaking ? 'Detener Audio' : 'Escuchar Guía'}
                    </button>
                    
                    <button 
                        onClick={handleDownloadText}
                        className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-brand-900/20"
                    >
                        <Download className="w-4 h-4" />
                        Descargar TXT
                    </button>
                </div>
            </div>

            <div className="bg-dark-800 rounded-xl border border-dark-700 p-8 shadow-lg">
                <div className="prose prose-invert max-w-none">
                    <pre className="whitespace-pre-wrap font-sans text-gray-300 text-sm leading-relaxed">
                        {GUIDE_CONTENT}
                    </pre>
                </div>
            </div>

            <div className="bg-blue-900/20 border border-blue-900/50 p-4 rounded-lg flex items-start gap-3">
                <div className="p-2 bg-blue-900/30 rounded-lg shrink-0">
                    <Volume2 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-blue-300">Accesibilidad de Voz</h4>
                    <p className="text-xs text-blue-200/70 mt-1">
                        La función de "Escuchar Guía" utiliza el motor de síntesis de voz de su navegador. 
                        Para guardar el audio como archivo, por limitaciones de seguridad del navegador, se recomienda utilizar una herramienta de grabación de sistema mientras se reproduce la guía.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default UserGuide;
