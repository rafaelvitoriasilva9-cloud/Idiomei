
import React, { useRef } from 'react';
import { User } from '../types';
import { Download, X, Award, Share2 } from 'lucide-react';

interface CertificateViewProps {
    user: User;
    onClose: () => void;
}

export const CertificateView: React.FC<CertificateViewProps> = ({ user, onClose }) => {
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden relative animate-in zoom-in duration-300">
                
                {/* Actions Toolbar - Hidden on Print */}
                <div className="bg-slate-800 p-4 flex justify-between items-center print:hidden">
                    <h2 className="text-white font-bold flex items-center gap-2">
                        <Award className="text-yellow-400" /> Certificado Desbloqueado
                    </h2>
                    <div className="flex gap-2">
                        <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 flex items-center gap-2">
                            <Download size={16} /> Imprimir / PDF
                        </button>
                        <button onClick={onClose} className="bg-slate-700 text-white p-2 rounded-lg hover:bg-slate-600">
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Certificate Content */}
                <div className="p-10 text-center border-8 border-double border-slate-200 m-4 relative bg-[#fffdf0]">
                    {/* Watermark */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                        <Award size={400} />
                    </div>

                    <div className="relative z-10">
                        <div className="mb-8">
                            <h1 className="text-5xl font-black text-slate-800 tracking-tight font-serif uppercase mb-2">Certificado</h1>
                            <p className="text-xl text-slate-500 font-serif italic">de conclusão de módulo</p>
                        </div>

                        <p className="text-slate-600 mb-6 font-medium text-lg">Este certificado é concedido a</p>
                        
                        <h2 className="text-4xl font-black text-blue-600 mb-6 border-b-2 border-slate-300 inline-block pb-2 px-8 font-serif">
                            {user.name}
                        </h2>

                        <p className="text-slate-600 mb-8 text-lg">
                            Por completar com êxito o <strong>Módulo 1 - Fundamentos</strong> <br/>
                            do curso de <strong>{user.currentLanguage}</strong> no IDIOMEI.
                        </p>

                        <div className="flex justify-around items-end mt-16">
                            <div className="text-center">
                                <div className="text-slate-400 text-sm mb-2">{new Date().toLocaleDateString()}</div>
                                <div className="border-t border-slate-400 w-40 mx-auto"></div>
                                <div className="text-slate-500 text-xs font-bold uppercase mt-1">Data</div>
                            </div>
                            
                            <div className="mb-2">
                                <div className="w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-yellow-600 shadow-lg mx-auto">
                                    <Award size={48} className="text-yellow-900" />
                                </div>
                            </div>

                            <div className="text-center">
                                <div className="text-slate-400 text-sm mb-2 font-serif italic">Idiomei AI Team</div>
                                <div className="border-t border-slate-400 w-40 mx-auto"></div>
                                <div className="text-slate-500 text-xs font-bold uppercase mt-1">Instrutor</div>
                            </div>
                        </div>

                        <p className="text-[10px] text-slate-300 mt-10 uppercase tracking-widest">Verificado digitalmente por IDIOMEI</p>
                    </div>
                </div>

            </div>
            
            <style>{`
                @media print {
                    @page { size: landscape; margin: 0; }
                    body * { visibility: hidden; }
                    .max-w-2xl, .max-w-2xl * { visibility: visible; }
                    .max-w-2xl { position: absolute; left: 0; top: 0; width: 100%; height: 100%; margin: 0; box-shadow: none; max-width: none; }
                    .print\\:hidden { display: none !important; }
                    .border-8 { border-width: 4px; margin: 0; height: 100%; }
                }
            `}</style>
        </div>
    );
};
