import { usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { MdCheckCircle, MdError, MdClose } from 'react-icons/md';

export default function FlashMessage() {
    const { flash = {} } = usePage().props;
    const [isVisible, setIsVisible] = useState(false);
    const [message, setMessage] = useState(null);
    const [type, setType] = useState('success');

    useEffect(() => {
        if (flash?.success) {
            setMessage(flash.success);
            setType('success');
            setIsVisible(true);
        } else if (flash?.error) {
            setMessage(flash.error);
            setType('error');
            setIsVisible(true);
        }

        if (flash?.success || flash?.error) {
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [flash]);

    if (!isVisible || !message) return null;

    return (
        <div className="fixed bottom-10 right-10 z-[100] animate-in slide-in-from-right-10 duration-500">
            <div className={`flex items-center gap-3 px-5 py-3 rounded-xl shadow-2xl border ${
                type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : 'bg-red-50 border-red-200 text-red-800'
            }`}>
                {type === 'success' ? <MdCheckCircle size={24} /> : <MdError size={24} />}
                <p className="font-bold text-sm">{message}</p>
                <button 
                    onClick={() => setIsVisible(false)}
                    className="ml-4 p-1 hover:bg-black/5 rounded-full transition-colors"
                >
                    <MdClose size={18} />
                </button>
            </div>
        </div>
    );
}
