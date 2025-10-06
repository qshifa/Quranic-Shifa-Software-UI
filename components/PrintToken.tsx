import React, { useState, useRef } from 'react';
import { Appointment, Patient, TokenSettings, TokenComponent } from '../types';
import { IconPrinter, IconXCircle, IconDownload, IconSpinner, IconShare2 } from './Icons';
import { ToastType } from './Toast';
import { EscPosEncoder } from '../lib/escposEncoder';
import { bluetoothService } from '../lib/bluetoothService';
import { useAppContext } from '../context/AppContext';

declare const html2canvas: any;
declare const jspdf: any;

interface PrintTokenProps {
    appointment: Appointment;
    patient: Patient;
    settings: TokenSettings;
    onClose: () => void;
    showToast: (message: string, type: ToastType) => void;
}

const QRCode: React.FC<{ data: string }> = ({ data }) => {
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(
        data
    )}&size=150x150&margin=0&bgcolor=ffffff`;
    
    return (
         <div className="bg-white p-1 rounded-sm shadow-inner border w-full h-full">
            <img src={qrCodeUrl} alt="Appointment QR Code" className="w-full h-full object-contain" crossOrigin="anonymous" />
        </div>
    );
};

const TokenComponentRenderer: React.FC<{
    component: TokenComponent;
    appointment: Appointment;
    patient: Patient;
    settings: TokenSettings;
}> = ({ component, appointment, patient, settings }) => {
    if (!component.enabled) return null;

    const headerStyle: React.CSSProperties = { color: settings.headerColor };
    const serialStyle: React.CSSProperties = {
        color: settings.serialColor,
        fontSize: `${settings.serialFontSize}px`,
        fontWeight: settings.serialFontWeight as React.CSSProperties['fontWeight'],
    };
    
    const textStyle: React.CSSProperties = {
        fontSize: component.fontSize ? `${component.fontSize}px` : undefined,
        fontWeight: (component.fontWeight as React.CSSProperties['fontWeight']) || undefined,
    };
    
    const isReturningForTreatment = appointment.treatmentStatus === 'Incomplete' && !appointment.serialNumber;

    switch (component.type) {
        case 'logo':
            return settings.logoUrl ? <img src={settings.logoUrl} alt="Logo" style={{ width: `${settings.logoWidth}px`, height: 'auto' }} className={`mb-2 object-contain ${settings.textAlign === 'center' ? 'mx-auto' : ''}`} crossOrigin="anonymous" /> : null;
        case 'header':
            return <h2 className="text-lg font-bold" style={{...headerStyle, ...textStyle}}>{component.text}</h2>;
        case 'serialNumber':
            return (
                <div className="my-2">
                    <p className="text-center text-sm">{isReturningForTreatment ? 'অসম্পূর্ণ চিকিৎসার জন্য' : 'রোগীর সিরিয়াল টোকেন'}</p>
                    {isReturningForTreatment ? (
                        <p className="text-4xl font-bold text-center my-2 leading-none" style={{ color: settings.serialColor }}>চিকিৎসার জন্য</p>
                    ) : (
                        <p className="text-center my-2 leading-none" style={serialStyle}>
                            {appointment.serialNumber?.toLocaleString('bn-BD')}
                        </p>
                    )}
                </div>
            );
        case 'patientName':
            return <p style={textStyle}><strong>রোগী:</strong> <span className="font-extrabold">{patient.name}</span></p>;
        case 'patientId':
            return <p style={textStyle}><strong>ID:</strong> {patient.id}</p>;
        case 'dateTime':
            return (
                <div style={textStyle}>
                    <p><strong>তারিখ:</strong> {new Date(appointment.date).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p><strong>সময়:</strong> {appointment.time}</p>
                </div>
            );
        case 'qrCodeAndFee':
            return appointment.qrCodeData ? (
                <div className="mt-4">
                    <div className="flex justify-between items-center">
                        <div className="text-sm space-y-1">
                            <p>অ্যাপয়েন্টমেন্ট ফি:</p>
                            <p className="text-2xl font-bold">৳{appointment.consultationFee?.toLocaleString('bn-BD') || 500}</p>
                        </div>
                        <div className="text-center">
                            <div className="inline-block w-20 h-20">
                                <QRCode data={appointment.qrCodeData} />
                            </div>
                        </div>
                    </div>
                    <p className="text-xs mt-2 text-center">পেমেন্ট করতে বা বিস্তারিত জানতে স্ক্যান করুন</p>
                </div>
            ) : null;
        case 'customText':
            return <p className="my-2" style={textStyle}>{component.text}</p>;
        case 'divider':
            return <div className="my-2 w-full border-t" style={{ borderTopStyle: component.style || 'dashed', borderTopColor: 'black' }} />;
        case 'softwareCredit':
            return <p className="text-center text-xs mt-2 opacity-75" style={textStyle}>{component.text}</p>;
        case 'footer':
            return <p className="text-center text-xs mt-4" style={textStyle}>{component.text}</p>;
        default:
            return null;
    }
};


const PrintToken: React.FC<PrintTokenProps> = ({ appointment, patient, settings, onClose, showToast }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const { state } = useAppContext();
    const tokenPreviewRef = useRef<HTMLDivElement>(null);

    const handlePosPrint = async () => {
        if (!state.bluetoothDevice) {
            showToast('কোনো ব্লুটুথ প্রিন্টার সংযুক্ত নেই।', 'error');
            return;
        }
        if (!tokenPreviewRef.current) {
            showToast('টোকেন প্রিভিউ রেন্ডার করা যায়নি।', 'error');
            return;
        }

        setIsProcessing(true);
        showToast('প্রিন্টারে ডেটা পাঠানো হচ্ছে...', 'success');

        try {
            const canvas = await html2canvas(tokenPreviewRef.current, {
                scale: 2, // Higher scale for better resolution
                useCORS: true,
                backgroundColor: '#ffffff',
            });

            const encoder = new EscPosEncoder();
            const commands = encoder
                .initialize()
                .image(canvas, { align: 'center', highDensity: true })
                .feed(3)
                .cut()
                .getBuffer();

            await bluetoothService.print(commands);
            showToast('টোকেন সফলভাবে প্রিন্ট হয়েছে!', 'success');
        } catch (err: any) {
            console.error('POS Print Error:', err);
            showToast(err.message || 'প্রিন্ট করতে ব্যর্থ হয়েছে।', 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleWebPrint = () => {
        window.print();
    };

    const handleDownloadPdf = async () => {
        if (!tokenPreviewRef.current || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
            showToast('PDF তৈরির জন্য প্রয়োজনীয় লাইব্রেরি লোড হয়নি।', 'error');
            return;
        }

        setIsProcessing(true);

        try {
            const canvas = await html2canvas(tokenPreviewRef.current, {
                scale: 3,
                useCORS: true,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/png');
            
            const pdfWidth = settings.paperWidth;
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            const { jsPDF } = jspdf;
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: [pdfWidth, pdfHeight]
            });
            
            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Shifa-Token-${appointment.serialNumber || appointment.id}.pdf`);
        } catch (error) {
            console.error("Error generating PDF:", error);
            showToast("দুঃখিত, PDF তৈরি করতে একটি সমস্যা হয়েছে।", 'error');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleShare = async () => {
        const isReturning = appointment.treatmentStatus === 'Incomplete' && !appointment.serialNumber;
        const shareText = isReturning 
            ? `রোগী: ${patient.name}\nস্ট্যাটাস: অসম্পূর্ণ চিকিৎসার জন্য এসেছেন\nতারিখ: ${new Date(appointment.date).toLocaleDateString('bn-BD')}`
            : `রোগী: ${patient.name}\nসিরিয়াল: ${appointment.serialNumber?.toLocaleString('bn-BD') || 'N/A'}\nতারিখ: ${new Date(appointment.date).toLocaleDateString('bn-BD')}\nসময়: ${appointment.time}`;

        const shareData = {
            title: 'শিফা সেন্টারের অ্যাপয়েন্টমেন্ট টোকেন',
            text: shareText,
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                await navigator.clipboard.writeText(shareData.text);
                showToast("টোকেনের বিবরণ ক্লিপবোর্ডে কপি করা হয়েছে।", "success");
            }
        } catch (err) {
            console.error('Error sharing:', err);
            showToast("শেয়ার করার সময় একটি সমস্যা হয়েছে।", "error");
        }
    };
    
    const tokenContainerStyle: React.CSSProperties = {
        fontFamily: settings.fontFamily === 'monospace' ? 'monospace' : '"Hind Siliguri", sans-serif',
        fontSize: `${settings.baseFontSize}px`,
        border: `${settings.borderWidth}px ${settings.borderStyle} ${settings.borderColor}`,
        borderRadius: `${settings.borderRadius}px`,
        textAlign: settings.textAlign,
    };

    const printStyles = `
        @page {
            size: ${settings.paperWidth}mm auto;
            margin: ${settings.marginTop}mm ${settings.marginRight}mm ${settings.marginBottom}mm ${settings.marginLeft}mm;
        }
        @media print {
            body * {
                visibility: hidden;
            }
            #printable-token-modal, #printable-token-modal * {
                visibility: visible;
            }
            #printable-token-modal {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 0;
                transform: scale(${settings.printScale});
                transform-origin: top left;
                -webkit-print-color-adjust: exact;
                color-adjust: exact;
                border: none !important;
                box-shadow: none !important;
            }
        }
    `;
    
    const isPosPrinter = settings.printerType === 'escpos';

    return (
        <>
            <style>{printStyles}</style>
            <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4" aria-modal="true" role="dialog">
                <div className="bg-[--bg-card] rounded-lg shadow-xl w-full max-w-lg transform transition-all">
                    <div className="flex justify-between items-center p-4 border-b border-[--border-default]">
                        <h3 className="text-lg font-semibold text-[--text-heading]">টোকেন প্রিভিউ ও প্রিন্ট</h3>
                        <button onClick={onClose} className="p-1 rounded-full text-[--text-muted] hover:bg-[--bg-soft] focus:outline-none" aria-label="Close modal">
                           <IconXCircle className="w-6 h-6" />
                        </button>
                    </div>
                    
                    {/* Token Preview */}
                    <div className="p-6 bg-[--bg-soft] overflow-y-auto max-h-[60vh]">
                        <div id="printable-token-modal" ref={tokenPreviewRef} className="bg-white text-black p-4 mx-auto shadow-lg" style={{ ...tokenContainerStyle, width: `${settings.paperWidth}mm` }}>
                             <div className="space-y-2">
                                {settings.layout.map(component => (
                                    <TokenComponentRenderer
                                        key={component.id}
                                        component={component}
                                        appointment={appointment}
                                        patient={patient}
                                        settings={settings}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 flex flex-col sm:flex-row flex-wrap sm:justify-center items-center gap-3 bg-[--bg-card] border-t border-[--border-default] rounded-b-lg">
                        <button onClick={onClose} className="w-full sm:w-auto px-6 py-2.5 bg-[--bg-soft] text-[--text-heading] font-semibold rounded-lg hover:opacity-80 transition-colors text-sm">
                            বন্ধ করুন
                        </button>
                        <button onClick={handleDownloadPdf} disabled={isProcessing} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed text-sm">
                            {isProcessing ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconDownload className="w-5 h-5 mr-2" />}
                            <span>PDF ডাউনলোড</span>
                        </button>
                        <button onClick={handleShare} disabled={isProcessing} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-slate-600 text-white font-semibold rounded-lg hover:bg-slate-700 transition-colors disabled:opacity-70 text-sm">
                            <IconShare2 className="w-5 h-5 mr-2" />
                            <span>শেয়ার</span>
                        </button>
                        <button onClick={isPosPrinter ? handlePosPrint : handleWebPrint} disabled={isProcessing} className="w-full sm:w-auto flex items-center justify-center px-6 py-2.5 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-70 text-sm">
                            {isProcessing ? <IconSpinner className="w-5 h-5 mr-2" /> : <IconPrinter className="w-5 h-5 mr-2" />}
                            <span>{isPosPrinter ? 'POS প্রিন্ট' : 'প্রিন্ট করুন'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PrintToken;