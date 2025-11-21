import React, { useState, useEffect } from 'react';
import { ChecklistItem, CHECKLIST_QUESTIONS, Official, InductionRecord, InductionResponse } from '../types';
import { StorageService } from '../services/storageService';
import { Save, X, AlertCircle, Check, Upload } from 'lucide-react';

interface InductionFormProps {
    onClose: () => void;
    onSave: () => void;
}

const PCP_INSPECTORS = [
    "José Guash",
    "José Romero",
    "Alexis Gutiérrez",
    "Luis Navas"
];

const InductionForm: React.FC<InductionFormProps> = ({ onClose, onSave }) => {
    const [officials, setOfficials] = useState<Official[]>([]);
    const [selectedOfficialId, setSelectedOfficialId] = useState<string>('');
    const [inspectorName, setInspectorName] = useState('');
    const [responses, setResponses] = useState<Record<number, InductionResponse>>({});
    const [score, setScore] = useState(0);

    useEffect(() => {
        setOfficials(StorageService.getOfficials().filter(o => o.isActive));
        // Initialize responses
        const initialResponses: Record<number, InductionResponse> = {};
        CHECKLIST_QUESTIONS.forEach(q => {
            initialResponses[q.id] = {
                questionId: q.id,
                value: 'Si', // Default to yes for faster filling
                observation: ''
            };
        });
        setResponses(initialResponses);
    }, []);

    useEffect(() => {
        calculateScore();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [responses]);

    const calculateScore = () => {
        let totalApplicable = 0;
        let totalYes = 0;

        Object.values(responses).forEach((r: InductionResponse) => {
            if (r.value !== 'NA') {
                totalApplicable++;
                if (r.value === 'Si') totalYes++;
            }
        });

        setScore(totalApplicable === 0 ? 0 : Math.round((totalYes / totalApplicable) * 100));
    };

    const handleResponseChange = (id: number, field: keyof InductionResponse, value: any) => {
        setResponses(prev => ({
            ...prev,
            [id]: { ...prev[id], [field]: value }
        }));
    };

    const handleEvidenceUpload = (questionId: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                handleResponseChange(questionId, 'evidenceUrl', reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedOfficialId || !inspectorName) {
            alert("Por favor complete los datos generales.");
            return;
        }

        const official = officials.find(o => o.id === selectedOfficialId);
        if (!official) return;

        const record: InductionRecord = {
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            inspectorName,
            officialId: selectedOfficialId,
            officialName: official.fullName,
            post: official.post,
            responses: Object.values(responses),
            score,
            status: 'Completada',
            week: StorageService.getCurrentWeek()
        };

        StorageService.saveInduction(record);
        onSave();
        onClose();
    };

    const selectedOfficial = officials.find(o => o.id === selectedOfficialId);

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-dark-900 w-full max-w-4xl rounded-xl shadow-2xl border border-dark-700 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b border-dark-700 flex justify-between items-center bg-dark-800 rounded-t-xl">
                    <div>
                        <h2 className="text-xl font-bold text-white">Nueva Inducción / Checklist</h2>
                        <p className="text-sm text-gray-400">Semana: {StorageService.getCurrentWeek()}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <form id="induction-form" onSubmit={handleSubmit} className="space-y-8">
                        
                        {/* General Data */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-300">Inspector PCP</label>
                                <select 
                                    required
                                    className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                                    value={inspectorName}
                                    onChange={e => setInspectorName(e.target.value)}
                                >
                                    <option value="">Seleccionar Inspector...</option>
                                    {PCP_INSPECTORS.map(name => (
                                        <option key={name} value={name}>{name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-gray-300">Oficial de Seguridad</label>
                                <select 
                                    required
                                    className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                                    value={selectedOfficialId}
                                    onChange={e => setSelectedOfficialId(e.target.value)}
                                >
                                    <option value="">Seleccionar Oficial...</option>
                                    {officials.map(off => (
                                        <option key={off.id} value={off.id}>{off.fullName} - {off.post}</option>
                                    ))}
                                </select>
                            </div>
                            {selectedOfficial && (
                                <div className="md:col-span-2 bg-dark-800 p-4 rounded-lg border border-dark-700 flex gap-4 text-sm text-gray-300">
                                    <span><strong>Cédula:</strong> {selectedOfficial.cedula}</span>
                                    <span><strong>Puesto:</strong> {selectedOfficial.post}</span>
                                    <span><strong>Cargo:</strong> {selectedOfficial.role}</span>
                                </div>
                            )}
                        </div>

                        {/* Checklist */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-white border-b border-dark-700 pb-2">Lista de Verificación</h3>
                            
                            {CHECKLIST_QUESTIONS.map((item) => (
                                <div key={item.id} className="bg-dark-800 p-4 rounded-lg border border-dark-700 transition-colors hover:border-dark-500">
                                    <div className="flex flex-col md:flex-row md:items-start gap-4">
                                        <div className="flex-1">
                                            <span className="text-xs font-bold text-brand-400 uppercase tracking-wider">{item.category}</span>
                                            <p className="text-white mt-1">{item.id}. {item.question}</p>
                                        </div>
                                        
                                        <div className="flex flex-col gap-2 min-w-[200px]">
                                            <div className="flex rounded-md shadow-sm" role="group">
                                                <button 
                                                    type="button"
                                                    onClick={() => handleResponseChange(item.id, 'value', 'Si')}
                                                    className={`px-4 py-2 text-sm font-medium rounded-l-lg border ${
                                                        responses[item.id]?.value === 'Si' 
                                                        ? 'bg-brand-600 text-white border-brand-600' 
                                                        : 'bg-dark-700 text-gray-300 border-dark-600 hover:bg-dark-600'
                                                    }`}
                                                >
                                                    Sí
                                                </button>
                                                <button 
                                                    type="button"
                                                    onClick={() => handleResponseChange(item.id, 'value', 'No')}
                                                    className={`px-4 py-2 text-sm font-medium border-t border-b ${
                                                        responses[item.id]?.value === 'No' 
                                                        ? 'bg-red-600 text-white border-red-600' 
                                                        : 'bg-dark-700 text-gray-300 border-dark-600 hover:bg-dark-600'
                                                    }`}
                                                >
                                                    No
                                                </button>
                                                <button 
                                                    type="button"
                                                    onClick={() => handleResponseChange(item.id, 'value', 'NA')}
                                                    className={`px-4 py-2 text-sm font-medium rounded-r-lg border ${
                                                        responses[item.id]?.value === 'NA' 
                                                        ? 'bg-gray-600 text-white border-gray-600' 
                                                        : 'bg-dark-700 text-gray-300 border-dark-600 hover:bg-dark-600'
                                                    }`}
                                                >
                                                    N/A
                                                </button>
                                            </div>

                                            {responses[item.id]?.value === 'No' && (
                                                <div className="animate-fade-in">
                                                    <textarea 
                                                        placeholder="Describa la desviación (Obligatorio)"
                                                        required
                                                        className="w-full bg-dark-900 border border-red-900/50 rounded p-2 text-sm text-white focus:border-red-500 focus:outline-none"
                                                        value={responses[item.id]?.observation}
                                                        onChange={e => handleResponseChange(item.id, 'observation', e.target.value)}
                                                    />
                                                </div>
                                            )}
                                            {responses[item.id]?.value === 'Si' && (
                                                <input 
                                                    type="text" 
                                                    placeholder="Observación (Opcional)"
                                                    className="w-full bg-dark-900 border border-dark-600 rounded p-2 text-sm text-white focus:border-brand-500 focus:outline-none"
                                                    value={responses[item.id]?.observation}
                                                    onChange={e => handleResponseChange(item.id, 'observation', e.target.value)}
                                                />
                                            )}

                                            {/* Evidence Upload */}
                                            <div className="mt-1">
                                                {responses[item.id]?.evidenceUrl ? (
                                                    <div className="relative w-full mt-2 h-24 bg-dark-900 rounded-lg border border-dark-600 overflow-hidden group">
                                                        <img 
                                                            src={responses[item.id]?.evidenceUrl} 
                                                            alt="Evidencia" 
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                             <button 
                                                                type="button"
                                                                onClick={() => handleResponseChange(item.id, 'evidenceUrl', undefined)}
                                                                className="p-1 bg-red-600 rounded-full text-white hover:bg-red-700"
                                                                title="Eliminar evidencia"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <label className="flex items-center justify-center gap-2 w-full py-2 border border-dashed border-dark-600 rounded-lg text-xs text-gray-400 hover:text-brand-400 hover:border-brand-500 hover:bg-dark-700/50 cursor-pointer transition-all">
                                                        <Upload className="w-3 h-3" />
                                                        <span>Adjuntar Foto</span>
                                                        <input 
                                                            type="file" 
                                                            accept="image/*" 
                                                            className="hidden"
                                                            onChange={(e) => handleEvidenceUpload(item.id, e)}
                                                        />
                                                    </label>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                    </form>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-dark-700 bg-dark-800 rounded-b-xl flex justify-between items-center">
                    <div className="flex items-center gap-4">
                        <div className="text-sm text-gray-400">Cumplimiento Total:</div>
                        <div className={`text-2xl font-bold ${score >= 85 ? 'text-brand-400' : score >= 70 ? 'text-yellow-400' : 'text-red-500'}`}>
                            {score}%
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button 
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-700 transition-colors font-medium"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit"
                            form="induction-form"
                            className="flex items-center gap-2 px-6 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-brand-900/20"
                        >
                            <Save className="w-4 h-4" />
                            Guardar Registro
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InductionForm;