import { Official, InductionRecord, Role, Post, OfficialLog } from '../types';

const STORAGE_KEYS = {
    OFFICIALS: 'pcp_officials_v1',
    INDUCTIONS: 'pcp_inductions_v1',
    OFFICIAL_LOGS: 'pcp_official_logs_v1'
};

// Seed data if empty
const seedOfficials: Official[] = [
    { id: '1', fullName: 'Emilio Augusto Álvarez', cedula: 'V-11.244.626', role: Role.SUPERVISOR, post: Post.SUPERVISOR, isActive: true, entryDate: '2023-01-15' },
    { id: '2', fullName: 'Henri Oriel Yepez Galindo', cedula: 'V-31.270.015', role: Role.OFICIAL, post: Post.PORTERIA, isActive: true, entryDate: '2024-03-10' },
    { id: '3', fullName: 'Jesús Adrián Bedoya Gómez', cedula: 'V-33.460.479', role: Role.OFICIAL, post: Post.PORTERIA, isActive: true, entryDate: '2024-02-01' },
    { id: '4', fullName: 'Carlos Jose Requena Leon', cedula: 'V-26.408.278', role: Role.OFICIAL, post: Post.ARCO_DESINFECCION, isActive: true, entryDate: '2023-11-20' },
    { id: '5', fullName: 'Williams Jesus Plaz Castro', cedula: 'V-20.232.792', role: Role.OFICIAL, post: Post.ARCO_DESINFECCION, isActive: true, entryDate: '2024-01-15' },
    { id: '6', fullName: 'José Alberto Bolívar Salinas', cedula: 'V-31.793.080', role: Role.OFICIAL, post: Post.RECORRIDA, isActive: true, entryDate: '2024-01-20' },
    { id: '7', fullName: 'Joel Alberto Bolivar Quinto', cedula: 'V-18.545.481', role: Role.OFICIAL, post: Post.RECORRIDA, isActive: true, entryDate: '2023-05-20' },
    { id: '8', fullName: 'Leonel Jankarlo Blanco Rangel', cedula: 'V-24.627.610', role: Role.OFICIAL, post: Post.NUCLEO_06, isActive: true, entryDate: '2023-08-15' },
    { id: '9', fullName: 'Daniel Jesus Bolivar Salinas', cedula: 'V-32.186.679', role: Role.OFICIAL, post: Post.NUCLEO_05, isActive: true, entryDate: '2024-02-10' },
    { id: '10', fullName: 'Jorge Jose Flores Tovar', cedula: 'V-9.870.749', role: Role.OFICIAL, post: Post.NUCLEO_04, isActive: true, entryDate: '2023-06-01' },
    { id: '11', fullName: 'Jose Ali Gonzalez Silva', cedula: 'V-13.254.030', role: Role.OFICIAL, post: Post.NUCLEO_04, isActive: true, entryDate: '2023-07-12' },
    { id: '12', fullName: 'Mauro Coromoto Araque Matute', cedula: 'V-10.619.404', role: Role.OFICIAL, post: Post.NUCLEO_03, isActive: true, entryDate: '2023-04-10' },
    { id: '13', fullName: 'Facundo Rafael Ramírez Flores', cedula: 'V-11.239.416', role: Role.OFICIAL, post: Post.NUCLEO_02, isActive: true, entryDate: '2023-03-05' },
    { id: '14', fullName: 'Edwin José Sequera Salazar', cedula: 'V-22.576.181', role: Role.OFICIAL, post: Post.NUCLEO_01, isActive: true, entryDate: '2024-02-01' },
    { id: '15', fullName: 'Simon Alberto Noriega Solorzano', cedula: 'V-14.694.931', role: Role.OFICIAL, post: Post.MANANTIAL, isActive: true, entryDate: '2023-09-01' },
    { id: '16', fullName: 'Jesus Rafael Segovia', cedula: 'V-9.872.848', role: Role.OFICIAL, post: Post.MANANTIAL, isActive: true, entryDate: '2023-09-15' },
    { id: '17', fullName: 'Jesus Enrique Aponte Flores', cedula: 'V-10.616.902', role: Role.OFICIAL, post: Post.MANANTIAL, isActive: true, entryDate: '2023-10-01' },
    { id: '18', fullName: 'Simon Alberto Pardo Quiñonez', cedula: 'V-16.205.018', role: Role.SUPERVISOR, post: Post.RECORRIDA, isActive: true, entryDate: '2023-02-20' },
    { id: '19', fullName: 'Gregory Noel Rojas Herrera', cedula: 'V-25.519.147', role: Role.OFICIAL, post: Post.PORTERIA, isActive: true, entryDate: '2024-01-05' },
    { id: '20', fullName: 'Victor Manuel Garcia', cedula: 'V-31.871.576', role: Role.OFICIAL, post: Post.PORTERIA, isActive: true, entryDate: '2024-03-01' },
    { id: '21', fullName: 'Antonys Josue Aular Rios', cedula: 'V-31.633.273', role: Role.OFICIAL, post: Post.ARCO_DESINFECCION, isActive: true, entryDate: '2024-02-15' },
    { id: '22', fullName: 'Manuel Yasmani Martinez Arguello', cedula: 'V-25.259.685', role: Role.OFICIAL, post: Post.RECORRIDA, isActive: true, entryDate: '2023-12-10' },
    { id: '23', fullName: 'Brayan Mil Garcia Gutierrez', cedula: 'V-20.675.064', role: Role.OFICIAL, post: Post.ARCO_DESINFECCION, isActive: true, entryDate: '2023-11-01' },
    { id: '24', fullName: 'Jose Arturo Lopez Lopez', cedula: 'V-14.218.376', role: Role.OFICIAL, post: Post.NUCLEO_06, isActive: true, entryDate: '2023-08-20' },
    { id: '25', fullName: 'Keniz Alfredo Correa Torres', cedula: 'V-8.168.891', role: Role.OFICIAL, post: Post.NUCLEO_05, isActive: true, entryDate: '2023-05-15' },
    { id: '26', fullName: 'Luis Isrrael Key Mendoza', cedula: 'V-16.270.276', role: Role.OFICIAL, post: Post.NUCLEO_04, isActive: true, entryDate: '2023-06-20' },
    { id: '27', fullName: 'Francisco Berenice Solis Castillo', cedula: 'V-8.196.700', role: Role.OFICIAL, post: Post.NUCLEO_04, isActive: true, entryDate: '2023-07-01' },
    { id: '28', fullName: 'Antonio Jesus Ruiz Carrillo', cedula: 'V-26.714.747', role: Role.OFICIAL, post: Post.NUCLEO_03, isActive: true, entryDate: '2023-09-10' },
    { id: '29', fullName: 'Henrry Joaquin Carapaica', cedula: 'V-9.666.989', role: Role.OFICIAL, post: Post.NUCLEO_02, isActive: true, entryDate: '2023-04-01' },
    { id: '30', fullName: 'Jose Gregorio Carrillo Rojas', cedula: 'V-27.698.560', role: Role.OFICIAL, post: Post.NUCLEO_01, isActive: true, entryDate: '2024-01-10' },
    { id: '31', fullName: 'Mario Natanael Rebolledo Laya', cedula: 'V-31.929.032', role: Role.OFICIAL, post: Post.NUCLEO_01, isActive: true, entryDate: '2024-02-20' },
    { id: '32', fullName: 'Darril José Blanco Blanco', cedula: 'V-19.405.932', role: Role.OFICIAL, post: Post.MANANTIAL, isActive: true, entryDate: '2023-10-10' },
    { id: '33', fullName: 'Hector Rafael Cardoza', cedula: 'V-9.871.876', role: Role.OFICIAL, post: Post.MANANTIAL, isActive: true, entryDate: '2023-03-15' },
    { id: '34', fullName: 'Elias Daniel Mendoza', cedula: 'V-12.583.227', role: Role.OFICIAL, post: Post.MANANTIAL, isActive: true, entryDate: '2023-05-05' }
];

export const StorageService = {
    getOfficials: (): Official[] => {
        const data = localStorage.getItem(STORAGE_KEYS.OFFICIALS);
        if (!data) {
            localStorage.setItem(STORAGE_KEYS.OFFICIALS, JSON.stringify(seedOfficials));
            return seedOfficials;
        }
        return JSON.parse(data);
    },

    saveOfficial: (official: Official) => {
        const list = StorageService.getOfficials();
        const index = list.findIndex(o => o.id === official.id);
        if (index >= 0) {
            list[index] = official;
        } else {
            list.push(official);
        }
        localStorage.setItem(STORAGE_KEYS.OFFICIALS, JSON.stringify(list));
    },

    deleteOfficial: (id: string) => {
        const list = StorageService.getOfficials().filter(o => o.id !== id);
        localStorage.setItem(STORAGE_KEYS.OFFICIALS, JSON.stringify(list));
    },

    // Logs Management
    getOfficialLogs: (officialId: string): OfficialLog[] => {
        const data = localStorage.getItem(STORAGE_KEYS.OFFICIAL_LOGS);
        const logs: OfficialLog[] = data ? JSON.parse(data) : [];
        return logs.filter(log => log.officialId === officialId).sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
    },

    addOfficialLog: (log: OfficialLog) => {
        const data = localStorage.getItem(STORAGE_KEYS.OFFICIAL_LOGS);
        const logs: OfficialLog[] = data ? JSON.parse(data) : [];
        logs.push(log);
        localStorage.setItem(STORAGE_KEYS.OFFICIAL_LOGS, JSON.stringify(logs));
    },

    getInductions: (): InductionRecord[] => {
        const data = localStorage.getItem(STORAGE_KEYS.INDUCTIONS);
        return data ? JSON.parse(data) : [];
    },

    saveInduction: (induction: InductionRecord) => {
        const list = StorageService.getInductions();
        // Check if exists to update
        const index = list.findIndex(i => i.id === induction.id);
        if (index >= 0) {
            list[index] = induction;
        } else {
            list.push(induction);
        }
        localStorage.setItem(STORAGE_KEYS.INDUCTIONS, JSON.stringify(list));
    },

    // Helper to get week number string "2025-W10"
    getCurrentWeek: (): string => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
        const week1 = new Date(date.getFullYear(), 0, 4);
        const weekNumber = 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
        return `${date.getFullYear()}-W${weekNumber.toString().padStart(2, '0')}`;
    },

    exportToCSV: (filename: string, rows: any[]) => {
        if (!rows || !rows.length) return;
        const separator = ',';
        const keys = Object.keys(rows[0]);
        const csvContent =
            keys.join(separator) +
            '\n' +
            rows.map(row => {
                return keys.map(k => {
                    let cell = row[k] === null || row[k] === undefined ? '' : row[k];
                    cell = cell instanceof Date ? cell.toLocaleString() : cell.toString().replace(/"/g, '""');
                    if (cell.search(/("|,|\n)/g) >= 0) cell = `"${cell}"`;
                    return cell;
                }).join(separator);
            }).join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', filename);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    }
};