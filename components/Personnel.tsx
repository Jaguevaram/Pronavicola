import React, { useState } from 'react';
import { Official, Role, Post, OfficialLog } from '../types';
import { StorageService } from '../services/storageService';
import { Plus, Trash2, Search, User, MapPin, BadgeCheck, Upload, Pencil, Filter, History, X, Clock } from 'lucide-react';

interface PersonnelProps {
    officials: Official[];
    onUpdate: () => void;
}

const Personnel: React.FC<PersonnelProps> = ({ officials, onUpdate }) => {
    const [showModal, setShowModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [currentHistory, setCurrentHistory] = useState<OfficialLog[]>([]);
    const [selectedHistoryName, setSelectedHistoryName] = useState('');

    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState<'active' | 'inactive' | 'all'>('active');
    const [editingId, setEditingId] = useState<string | null>(null);
    
    // Form State
    const [formData, setFormData] = useState<Partial<Official>>({
        fullName: '',
        cedula: '',
        role: Role.OFICIAL,
        post: Post.PORTERIA,
        isActive: true,
        photoUrl: ''
    });

    // Image compression logic
    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 300;
                    const MAX_HEIGHT = 300;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    
                    // Compress to JPEG with 0.7 quality to save space
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
                    setFormData(prev => ({ ...prev, photoUrl: dataUrl }));
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const handleEdit = (official: Official) => {
        setFormData({
            fullName: official.fullName,
            cedula: official.cedula,
            role: official.role,
            post: official.post,
            isActive: official.isActive,
            photoUrl: official.photoUrl || ''
        });
        setEditingId(official.id);
        setShowModal(true);
    };

    const handleViewHistory = (official: Official) => {
        const logs = StorageService.getOfficialLogs(official.id);
        setCurrentHistory(logs);
        setSelectedHistoryName(official.fullName);
        setShowHistoryModal(true);
    };

    const handleClose = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ fullName: '', cedula: '', role: Role.OFICIAL, post: Post.PORTERIA, isActive: true, photoUrl: '' });
    };

    const createLog = (officialId: string, type: OfficialLog['changeType'], desc: string, prev?: string, curr?: string) => {
        StorageService.addOfficialLog({
            id: crypto.randomUUID(),
            officialId,
            timestamp: new Date().toISOString(),
            changeType: type,
            description: desc,
            previousValue: prev,
            newValue: curr
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (editingId) {
            const original = officials.find(o => o.id === editingId);
            if (original) {
                const updatedOfficial: Official = {
                    ...original,
                    fullName: formData.fullName!,
                    cedula: formData.cedula!,
                    role: formData.role as Role,
                    post: formData.post as Post,
                    photoUrl: formData.photoUrl,
                    isActive: formData.isActive ?? original.isActive
                };

                // Detect Changes for History
                if (original.post !== updatedOfficial.post) {
                    createLog(original.id, 'Puesto', `Cambio de puesto de ${original.post} a ${updatedOfficial.post}`, original.post, updatedOfficial.post);
                }
                if (original.role !== updatedOfficial.role) {
                    createLog(original.id, 'Rol', `Cambio de rol de ${original.role} a ${updatedOfficial.role}`, original.role, updatedOfficial.role);
                }
                if (original.isActive !== updatedOfficial.isActive) {
                    const statusDesc = updatedOfficial.isActive ? 'Reactivación de oficial' : 'Desactivación de oficial';
                    createLog(original.id, 'Estatus', statusDesc, original.isActive ? 'Activo' : 'Inactivo', updatedOfficial.isActive ? 'Activo' : 'Inactivo');
                }
                
                StorageService.saveOfficial(updatedOfficial);
            }
        } else {
            const newId = crypto.randomUUID();
            const newOfficial: Official = {
                id: newId,
                fullName: formData.fullName!,
                cedula: formData.cedula!,
                role: formData.role as Role,
                post: formData.post as Post,
                isActive: formData.isActive ?? true,
                entryDate: new Date().toISOString().split('T')[0],
                photoUrl: formData.photoUrl
            };
            
            StorageService.saveOfficial(newOfficial);
            createLog(newId, 'Creación', 'Registro inicial del oficial en el sistema');
        }

        handleClose();
        onUpdate();
    };

    const handleDelete = (id: string) => {
        if (window.confirm('¿Está seguro de eliminar a este oficial?')) {
            StorageService.deleteOfficial(id);
            onUpdate();
        }
    };

    const filteredOfficials = officials.filter(o => {
        const matchesSearch = o.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              o.cedula.includes(searchTerm);
        const matchesStatus = filterStatus === 'all' ? true :
                              filterStatus === 'active' ? o.isActive : !o.isActive;
        
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-start md:items-center">
                <h2 className="text-2xl font-bold text-white">Gestión de Personal</h2>
                <button 
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-brand-900/20"
                >
                    <Plus className="w-4 h-4" />
                    Nuevo Oficial
                </button>
            </div>

            {/* Search and Filter Bar */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                    <input 
                        type="text"
                        placeholder="Buscar por nombre o cédula..."
                        className="w-full bg-dark-800 border border-dark-700 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                    />
                </div>
                
                <div className="relative min-w-[200px]">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10">
                        <Filter className="w-5 h-5 text-gray-500" />
                    </div>
                    <select
                        className="w-full bg-dark-800 border border-dark-700 rounded-xl pl-10 pr-4 py-3 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none appearance-none cursor-pointer"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                    >
                        <option value="active">Activos</option>
                        <option value="inactive">Inactivos</option>
                        <option value="all">Todos</option>
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </div>
                </div>
            </div>

            {/* Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredOfficials.map(official => (
                    <div key={official.id} className={`bg-dark-800 border border-dark-700 rounded-xl p-6 hover:border-brand-500/50 transition-colors group shadow-lg relative ${!official.isActive ? 'opacity-75' : ''}`}>
                        <div className="flex justify-between items-start mb-4">
                            <div className="w-16 h-16 rounded-full overflow-hidden bg-dark-700 border-2 border-dark-600 flex items-center justify-center flex-shrink-0">
                                {official.photoUrl ? (
                                    <img src={official.photoUrl} alt={official.fullName} className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-8 h-8 text-brand-400" />
                                )}
                            </div>
                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    onClick={() => handleViewHistory(official)}
                                    className="text-gray-500 hover:text-blue-400 transition-colors"
                                    title="Ver Historial"
                                >
                                    <History className="w-5 h-5" />
                                </button>
                                <button 
                                    onClick={() => handleEdit(official)}
                                    className="text-gray-500 hover:text-brand-400 transition-colors"
                                    title="Editar"
                                >
                                    <Pencil className="w-5 h-5" />
                                </button>
                                <button 
                                    onClick={() => handleDelete(official.id)}
                                    className="text-gray-500 hover:text-red-500 transition-colors"
                                    title="Eliminar"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between mb-1">
                            <h3 className="text-lg font-bold text-white truncate flex-1" title={official.fullName}>{official.fullName}</h3>
                            {!official.isActive && (
                                <span className="text-xs bg-red-900/50 text-red-300 px-2 py-0.5 rounded ml-2">Inactivo</span>
                            )}
                        </div>
                        <p className="text-gray-400 text-sm mb-4 font-mono">{official.cedula}</p>
                        
                        <div className="space-y-2">
                            <div className="flex items-center gap-2 text-sm text-gray-300 bg-dark-900/50 p-2 rounded">
                                <BadgeCheck className="w-4 h-4 text-brand-500" />
                                <span>{official.role}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-300 bg-dark-900/50 p-2 rounded">
                                <MapPin className="w-4 h-4 text-blue-400" />
                                <span>{official.post}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredOfficials.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No se encontraron oficiales con los filtros seleccionados.
                </div>
            )}

            {/* History Modal */}
            {showHistoryModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-900 w-full max-w-2xl rounded-xl border border-dark-700 p-0 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-dark-700 flex justify-between items-center bg-dark-800">
                            <div>
                                <h3 className="text-xl font-bold text-white">Historial de Cambios</h3>
                                <p className="text-sm text-gray-400">{selectedHistoryName}</p>
                            </div>
                            <button onClick={() => setShowHistoryModal(false)} className="text-gray-400 hover:text-white">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-1">
                            {currentHistory.length > 0 ? (
                                <div className="relative border-l border-dark-700 ml-3 space-y-8">
                                    {currentHistory.map((log, idx) => (
                                        <div key={log.id} className="relative pl-8">
                                            <span className={`absolute -left-3 top-1 h-6 w-6 rounded-full border-2 flex items-center justify-center bg-dark-900 ${
                                                log.changeType === 'Creación' ? 'border-brand-500 text-brand-500' : 
                                                log.changeType === 'Estatus' ? 'border-red-500 text-red-500' : 'border-blue-500 text-blue-500'
                                            }`}>
                                                <Clock className="w-3 h-3" />
                                            </span>
                                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                                                <span className="text-sm font-bold text-white uppercase tracking-wider">{log.changeType}</span>
                                                <span className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</span>
                                            </div>
                                            <p className="text-gray-300 text-sm">{log.description}</p>
                                            {(log.previousValue || log.newValue) && (
                                                <div className="mt-2 text-xs bg-dark-800 p-2 rounded border border-dark-700 text-gray-400">
                                                    {log.previousValue && <div><span className="text-red-400">Anterior:</span> {log.previousValue}</div>}
                                                    {log.newValue && <div><span className="text-brand-400">Nuevo:</span> {log.newValue}</div>}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 py-8">No hay historial registrado para este oficial.</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-dark-900 w-full max-w-md rounded-xl border border-dark-700 p-6 shadow-2xl overflow-y-auto max-h-[90vh]">
                        <h3 className="text-xl font-bold text-white mb-6">{editingId ? 'Editar Oficial' : 'Registrar Nuevo Oficial'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Photo Upload */}
                            <div className="flex flex-col items-center mb-4">
                                <div className="w-24 h-24 rounded-full overflow-hidden bg-dark-800 border-2 border-dashed border-dark-600 flex items-center justify-center mb-3 relative group transition-colors hover:border-brand-500">
                                    {formData.photoUrl ? (
                                        <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <User className="w-10 h-10 text-gray-500" />
                                    )}
                                    <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                        <Upload className="w-6 h-6 text-white" />
                                        <input 
                                            type="file" 
                                            accept="image/*" 
                                            className="hidden" 
                                            onChange={handlePhotoUpload}
                                        />
                                    </label>
                                </div>
                                <span className="text-xs text-gray-400">Click en la imagen para subir foto</span>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Nombre Completo</label>
                                <input type="text" required className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none" 
                                    value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Cédula</label>
                                <input type="text" required className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none" 
                                    value={formData.cedula} onChange={e => setFormData({...formData, cedula: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Cargo</label>
                                <select className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                                    value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as Role})}>
                                    {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-1">Puesto Asignado</label>
                                <select className="w-full bg-dark-800 border border-dark-600 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
                                    value={formData.post} onChange={e => setFormData({...formData, post: e.target.value as Post})}>
                                    {Object.values(Post).map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>

                            <div className="flex items-center gap-3 pt-2">
                                <div className="relative flex items-center">
                                    <input 
                                        type="checkbox" 
                                        id="isActive"
                                        checked={formData.isActive}
                                        onChange={e => setFormData({...formData, isActive: e.target.checked})}
                                        className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-dark-600 bg-dark-800 transition-all checked:border-brand-500 checked:bg-brand-600 hover:border-brand-400"
                                    />
                                    <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100">
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-3.5 w-3.5"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            stroke="currentColor"
                                            strokeWidth="1"
                                        >
                                        <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                        ></path>
                                        </svg>
                                    </div>
                                </div>
                                <label htmlFor="isActive" className="text-sm font-medium text-gray-300 cursor-pointer select-none">
                                    Oficial Activo
                                </label>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button type="button" onClick={handleClose} className="flex-1 px-4 py-2 rounded-lg text-gray-300 hover:bg-dark-800 transition-colors">Cancelar</button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white rounded-lg transition-colors">
                                    {editingId ? 'Actualizar' : 'Guardar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Personnel;