import React from 'react';
import { ChevronRight, Lock } from 'lucide-react';
import { Logo } from './Logo';

interface LandingPageProps {
    onStart: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
    return (
        <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-brand-900/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-3xl"></div>
            </div>

            <div className="z-10 flex flex-col items-center text-center px-4 animate-fade-in space-y-10 max-w-4xl">
                {/* Logo Container */}
                <div className="relative mb-4 group">
                    <div className="absolute inset-0 bg-white/10 blur-2xl rounded-full opacity-20 group-hover:opacity-40 transition-opacity duration-500"></div>
                    <div className="relative bg-white px-12 py-8 rounded-3xl shadow-2xl border border-gray-100 transform group-hover:scale-105 transition-transform duration-300 flex items-center justify-center">
                        <Logo className="w-72 h-auto" />
                    </div>
                </div>

                {/* Text Content */}
                <div className="space-y-4">
                    <h1 className="text-2xl md:text-3xl font-bold text-white max-w-3xl mx-auto leading-tight tracking-tight">
                        Actualización del Proceso de Inducción al Personal de Vigilancia Privada.
                    </h1>
                </div>

                {/* CTA Button */}
                <button 
                    onClick={onStart}
                    className="group relative flex items-center gap-3 bg-brand-600 hover:bg-brand-500 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg shadow-brand-900/30 hover:shadow-brand-500/30 hover:-translate-y-1"
                >
                    <span>INGRESAR AL SISTEMA</span>
                    <div className="bg-white/20 p-1 rounded-full group-hover:bg-white/30 transition-colors">
                        <ChevronRight className="w-5 h-5" />
                    </div>
                </button>

                {/* Footer Info */}
                <div className="mt-16 flex items-center gap-2 text-xs text-gray-600 uppercase tracking-wider">
                    <Lock className="w-3 h-3" />
                    <span>Acceso Seguro &bull; v1.1.0</span>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;