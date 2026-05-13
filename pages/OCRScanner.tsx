
import React, { useState, useRef } from 'react';
import { scanReceipt } from '../services/geminiService';
import { OCRReceiptResult } from '../types';

const OCRScanner: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<OCRReceiptResult | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScan = async () => {
    if (!image) return;
    setIsScanning(true);
    try {
      const base64Data = image.split(',')[1];
      const data = await scanReceipt(base64Data);
      setResult(data);
    } catch (error) {
      console.error(error);
      alert("Erreur lors du scan de la facture.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black tracking-tighter text-black uppercase">Scan de Factures IA</h2>
        <p className="text-slate-500 text-sm font-medium">Automatisez la saisie de vos achats fournisseurs grâce à la vision par ordinateur.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Upload Section */}
        <div className="space-y-6">
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`aspect-[4/3] rounded-3xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden relative group ${
              image ? 'border-blue-500/50 bg-blue-500/5' : 'border-slate-200 hover:border-blue-500/30 hover:bg-slate-50'
            }`}
          >
            {image ? (
              <>
                <img src={image} alt="Facture" className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity">
                  <i className="fas fa-sync text-2xl text-white mb-2"></i>
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Changer l'image</span>
                </div>
              </>
            ) : (
              <div className="text-center p-10">
                <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-500 group-hover:text-blue-600 transition-colors">
                  <i className="fas fa-cloud-upload-alt text-2xl"></i>
                </div>
                <p className="text-sm font-bold text-black mb-1">Cliquez pour uploader</p>
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">JPG, PNG ou PDF</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
          </div>

          <button 
            onClick={handleScan}
            disabled={!image || isScanning}
            className={`w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${
              !image || isScanning 
                ? 'bg-slate-100 text-slate-500 cursor-not-allowed' 
                : 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 hover:bg-blue-500'
            }`}
          >
            {isScanning ? <i className="fas fa-circle-notch animate-spin"></i> : <i className="fas fa-bolt"></i>}
            {isScanning ? 'Extraction des données...' : 'Lancer l\'Analyse IA'}
          </button>
        </div>

        {/* Results Section */}
        <div className="glass-card rounded-3xl p-8 min-h-[400px] flex flex-col">
          <div className="flex items-center gap-2 mb-8">
            <i className="fas fa-file-invoice text-blue-600"></i>
            <h3 className="text-sm font-black text-black uppercase tracking-widest">Données Extraites</h3>
          </div>

          {result ? (
            <div className="flex-1 space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Fournisseur</p>
                  <p className="text-sm font-bold text-black">{result.fournisseur || 'Non détecté'}</p>
                </div>
                <div>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Date</p>
                  <p className="text-sm font-bold text-black">{result.date || 'Non détectée'}</p>
                </div>
                <div className="col-span-2 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                  <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mb-1">Total TTC</p>
                  <p className="text-2xl font-black text-black">{result.total?.toLocaleString() || 0} FCFA</p>
                </div>
              </div>

              <div>
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4">Articles Détectés</p>
                <div className="space-y-3">
                  {result.produits?.map((p, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-black">{p.nom}</span>
                        <span className="text-[9px] text-slate-500 uppercase">Qté: {p.quantite}</span>
                      </div>
                      <span className="text-xs font-black text-blue-600">{p.prix.toLocaleString()} FCFA</span>
                    </div>
                  ))}
                </div>
              </div>

              <button className="w-full py-4 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-black transition-all">
                Importer dans la Comptabilité
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
              <i className="fas fa-magic text-4xl mb-4 text-slate-400"></i>
              <p className="text-sm font-medium text-slate-500 max-w-[200px]">Uploadez une facture pour voir la magie de l'IA opérer.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OCRScanner;
