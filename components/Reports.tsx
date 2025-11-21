import React, { useState } from 'react';
import { InductionRecord } from '../types';
import { StorageService } from '../services/storageService';
import { FileSpreadsheet, Filter, Download } from 'lucide-react';

interface ReportsProps {
    inductions: InductionRecord[];
}

const Reports: React.FC<ReportsProps> = ({ inductions }) => {
    const [filterPost, setFilterPost] = useState('');
    const [filterWeek, setFilterWeek] = useState('');

    // Get unique values for filters
    const posts = Array.from(new Set(inductions.map(i => i.post)));
    const weeks = Array.from(new Set(inductions.map(i => i.week))).sort().reverse();

    const filteredData = inductions.filter(item => {
        return (filterPost === '' || item.post === filterPost) &&
               (filterWeek === '' || item.week === filterWeek);
    });

    const handleExport = () => {
        // Flatten data for CSV
        const exportData = filteredData.map(item => ({
            ID: item.id,
            Fecha: new Date(item.date).toLocaleDateString(),
            Semana: item.week,
            Inspector: item.inspectorName,
            Oficial: item.officialName,
            Puesto: item.post,
            Puntaje: item.score + '%',
            Estado: item.status,
            // Add simplified response string
            Observaciones: item.responses.filter(r => r.value === 'No').map(r => `Q${r.questionId}: ${r.observation}`).join(' | ')
        }));

        StorageService.exportToCSV(`Reporte_Inducciones_${new Date().toISOString().split('T')[0]}.csv`, exportData);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 className="text-2xl font-bold text-white">Reportes y Auditoría</h2>
                <button 
                    onClick={handleExport}
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-brand-900/20"
                >
                    <FileSpreadsheet className="w-4 h-4" />
                    Exportar Excel/CSV
                </button>
            </div>

            {/* Filters */}
            <div className="bg-dark-800 p-4 rounded-xl border border-dark-700 flex flex-col md:flex-row gap-4">
                <div className="flex items-center gap-2 text-brand-400 font-medium">
                    <Filter className="w-4 h-4" />
                    Filtros:
                </div>
                <select 
                    className="bg-dark-900 border border-dark-600 rounded-lg px-3 py-1.5 text-white text-sm focus:ring-1 focus:ring-brand-500 outline-none"
                    value={filterWeek}
                    onChange={e => setFilterWeek(e.target.value)}
                >
                    <option value="">Todas las Semanas</option>
                    {weeks.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
                <select 
                    className="bg-dark-900 border border-dark-600 rounded-lg px-3 py-1.5 text-white text-sm focus:ring-1 focus:ring-brand-500 outline-none"
                    value={filterPost}
                    onChange={e => setFilterPost(e.target.value)}
                >
                    <option value="">Todos los Puestos</option>
                    {posts.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
            </div>

            {/* Data Table */}
            <div className="bg-dark-800 rounded-xl border border-dark-700 shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-dark-900 text-gray-400 border-b border-dark-700">
                            <tr>
                                <th className="px-6 py-3">Semana</th>
                                <th className="px-6 py-3">Fecha</th>
                                <th className="px-6 py-3">Oficial</th>
                                <th className="px-6 py-3">Puesto</th>
                                <th className="px-6 py-3">Puntaje</th>
                                <th className="px-6 py-3">Desviaciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-dark-700">
                            {filteredData.map((record) => {
                                const deviations = record.responses.filter(r => r.value === 'No').length;
                                return (
                                    <tr key={record.id} className="hover:bg-dark-700/50 transition-colors">
                                        <td className="px-6 py-4 text-gray-400">{record.week}</td>
                                        <td className="px-6 py-4 text-white">{new Date(record.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-medium text-white">{record.officialName}</td>
                                        <td className="px-6 py-4 text-gray-300">{record.post}</td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                record.score >= 90 ? 'bg-green-900 text-green-200' :
                                                record.score >= 75 ? 'bg-yellow-900 text-yellow-200' :
                                                'bg-red-900 text-red-200'
                                            }`}>
                                                {record.score}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {deviations > 0 ? (
                                                <span className="text-red-400 flex items-center gap-1">
                                                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                                    {deviations} Hallazgos
                                                </span>
                                            ) : (
                                                <span className="text-green-400 flex items-center gap-1">
                                                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                                    Sin novedad
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                            {filteredData.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                                        No se encontraron registros con los filtros seleccionados.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Reports;