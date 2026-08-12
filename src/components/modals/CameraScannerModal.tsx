import React, { useState, useEffect, useRef } from 'react';
import { Camera, X, CheckCircle2, ScanLine, Sparkles, RefreshCw } from 'lucide-react';
import { Product } from '../../types';

interface CameraScannerModalProps {
  products: Product[];
  onScanBarcode: (barcode: string) => void;
  onClose: () => void;
}

export const CameraScannerModal: React.FC<CameraScannerModalProps> = ({
  products,
  onScanBarcode,
  onClose,
}) => {
  const [streamActive, setStreamActive] = useState(false);
  const [lastScanned, setLastScanned] = useState<Product | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let mediaStream: MediaStream | null = null;

    async function enableCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
          });
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
            setStreamActive(true);
          }
        }
      } catch (err) {
        console.warn('Câmera indisponível no ambiente de preview:', err);
        setStreamActive(false);
      }
    }

    enableCamera();

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleSimulateScan = (product: Product) => {
    setLastScanned(product);
    onScanBarcode(product.barcode);
    setTimeout(() => {
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-950 text-white rounded-3xl p-6 max-w-md w-full border border-indigo-500/40 shadow-2xl space-y-5 relative overflow-hidden text-center">
        {/* Top Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-sm text-slate-200 uppercase tracking-wider">
              Leitor de Código de Barras (Câmera)
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Scanner Stage */}
        <div className="relative w-full h-56 bg-slate-900 rounded-2xl border-2 border-indigo-500/50 overflow-hidden flex items-center justify-center">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${streamActive ? 'block' : 'hidden'}`}
          />

          {!streamActive && (
            <div className="space-y-2 text-slate-400 p-4">
              <ScanLine className="w-12 h-12 text-indigo-400 mx-auto animate-pulse" />
              <p className="text-xs font-bold text-slate-300">Aponte a câmera para o código de barras</p>
              <p className="text-[10px] text-slate-500">
                Suporta EAN-13, QR Code e etiquetas de balança fracionada
              </p>
            </div>
          )}

          {/* Scanner Overlay Box */}
          <div className="absolute inset-x-8 inset-y-10 border-2 border-amber-400 rounded-xl pointer-events-none flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.3)]">
            <div className="w-full h-0.5 bg-red-500 animate-ping"></div>
          </div>
        </div>

        {/* Scanned Feedback */}
        {lastScanned ? (
          <div className="p-3 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl text-emerald-300 flex items-center justify-center gap-2 text-xs font-bold animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>
              {lastScanned.name} - R$ {lastScanned.salePrice.toFixed(2)} (Adicionado ao carrinho!)
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">
              Acesso Rápido / Simulação de Leitura
            </span>
            <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
              {products.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  onClick={() => handleSimulateScan(p)}
                  className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left hover:border-indigo-500 transition text-[11px]"
                >
                  <span className="font-extrabold text-slate-200 block truncate">{p.name}</span>
                  <span className="text-[10px] text-amber-400 font-mono">{p.barcode}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
