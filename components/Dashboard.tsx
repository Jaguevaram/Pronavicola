import React, { useMemo } from 'react';
import { InductionRecord } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { AlertTriangle, CheckCircle, Users, Calendar } from 'lucide-react';

interface DashboardProps {
    inductions: InductionRecord[];
    officialsCount: number;
}

const Dashboard: React.FC<DashboardProps> = ({ inductions, officialsCount }) => {
    
    const stats = useMemo(() => {
        const total = inductions.length;
        const avgScore = total > 0 ? (inductions.reduce((acc, curr) => acc + curr.score, 0) / total).toFixed(1) : 0;
        const lowScoreCount = inductions.filter(i => i.score < 75).length;
        const recentInductions = inductions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
        
        return { total, avgScore, lowScoreCount, recentInductions };
    }, [inductions]);

    const complianceByPost = useMemo(() => {
        const groups: Record<string, { totalScore: number; count: number }> = {};
        inductions.forEach(ind => {
            if (!groups[ind.post]) groups[ind.post] = { totalScore: 0, count: 0 };
            groups[ind.post].totalScore += ind.score;
            groups[ind.post].count += 1;
        });

        return Object.keys(groups).map(post => ({
            name: post,
            cumplimiento: Math.round(groups[post].totalScore / groups[post].count)
        })).sort((a, b) => b.cumplimiento - a.cumplimiento);
    }, [inductions]);

    const complianceTrend = useMemo(() => {
        // Group by Date (simple trend)
        const groups: Record<string, { totalScore: number; count: number }> = {};
        inductions.forEach(ind => {
            const date = ind.date.split('T')[0];
            if (!groups[date]) groups[date] = { totalScore: 0, count: 0 };
            groups[date].totalScore += ind.score;
            groups[date].count += 1;
        });

        return Object.keys(groups).map(date => ({
            date,
            promedio: Math.round(groups[date].totalScore / groups[date].count)
        })).sort((a, b) => a.date.localeCompare(b.date)).slice(-7); // Last 7 days with data
    }, [inductions]);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-dark-800 p-4 rounded-xl border border-dark-700 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Total Inducciones</p>
                            <p className="text-2xl font-bold text-white">{stats.total}</p>
                        </div>
                        <div className="p-2 bg-brand-900/50 rounded-lg">
                            <Calendar className="w-6 h-6 text-brand-400" />
                        </div>
                    </div>
                </div>
                <div className="bg-dark-800 p-4 rounded-xl border border-dark-700 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Promedio Cumplimiento</p>
                            <p className={`text-2xl font-bold ${Number(stats.avgScore) > 85 ? 'text-brand-400' : 'text-yellow-400'}`}>
                                {stats.avgScore}%
                            </p>
                        </div>
                        <div className="p-2 bg-blue-900/30 rounded-lg">
                            <CheckCircle className="w-6 h-6 text-blue-400" />
                        </div>
                    </div>
                </div>
                <div className="bg-dark-800 p-4 rounded-xl border border-dark-700 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Oficiales Activos</p>
                            <p className="text-2xl font-bold text-white">{officialsCount}</p>
                        </div>
                        <div className="p-2 bg-purple-900/30 rounded-lg">
                            <Users className="w-6 h-6 text-purple-400" />
                        </div>
                    </div>
                </div>
                <div className="bg-dark-800 p-4 rounded-xl border border-dark-700 shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-400 text-sm">Alertas (Bajo Nivel)</p>
                            <p className="text-2xl font-bold text-red-400">{stats.lowScoreCount}</p>
                        </div>
                        <div className="p-2 bg-red-900/30 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-red-400" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-dark-800 p-6 rounded-xl border border-dark-700 shadow-lg">
                    <h3 className="text-lg font-semibold text-white mb-4">Cumplimiento por Puesto</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={complianceByPost} layout="vertical" margin={{ left: 20 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                                <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" />
                                <YAxis dataKey="name" type="category" width={100} stroke="#94a3b8" style={{ fontSize: '12px' }} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                                    cursor={{fill: '#334155', opacity: 0.4}}
                                />
                                <Bar dataKey="cumplimiento" fill="#22c55e" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-dark-800 p-6 rounded-xl border border-dark-700 shadow-lg">
                    <h3 className="text-lg font-semibold text-white mb-4">Tendencia de Cumplimiento Global</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={complianceTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis dataKey="date" stroke="#94a3b8" tickFormatter={(val) => val.slice(5)} />
                                <YAxis domain={[0, 100]} stroke="#94a3b8" />
                                <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }} />
                                <Line type="monotone" dataKey="promedio" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="bg-dark-800 rounded-xl border border-dark-700 shadow-lg overflow-hidden">
                <div className="p-6 border-b border-dark-700">
                    <h3 className="text-lg font-semibold text-white">Actividad Reciente</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs uppercase bg-dark-900 text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Fecha</th>
                                <th className="px-6 py-3">Oficial</th>
                                <th className="px-6 py-3">Puesto</th>
                                <th className="px-6 py-3">Inspector</th>
                                <th className="px-6 py-3">Puntaje</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recentInductions.map((ind) => (
                                <tr key={ind.id} className="border-b border-dark-700 hover:bg-dark-700/50">
                                    <td className="px-6 py-4 text-gray-300">{new Date(ind.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 font-medium text-white">{ind.officialName}</td>
                                    <td className="px-6 py-4 text-gray-300">{ind.post}</td>
                                    <td className="px-6 py-4 text-gray-300">{ind.inspectorName}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                            ind.score >= 90 ? 'bg-brand-900 text-brand-200' :
                                            ind.score >= 75 ? 'bg-yellow-900 text-yellow-200' :
                                            'bg-red-900 text-red-200'
                                        }`}>
                                            {ind.score}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {stats.recentInductions.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                                        No hay inducciones recientes.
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

export default Dashboard;