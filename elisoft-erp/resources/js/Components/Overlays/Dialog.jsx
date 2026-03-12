import Modal from './Modal';
import { MdClose } from 'react-icons/md';

export default function Dialog({ 
    show, 
    onClose, 
    title, 
    description, 
    children, 
    footer,
    maxWidth = '2xl' 
}) {
    return (
        <Modal show={show} onClose={onClose} maxWidth={maxWidth}>
            <div className="flex flex-col h-full">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                    <div>
                        <h3 className="text-lg font-bold text-gray-800 tracking-tight">
                            {title}
                        </h3>
                        {description && (
                            <p className="text-xs text-gray-500 mt-0.5 font-medium">
                                {description}
                            </p>
                        )}
                    </div>
                    <button 
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                    >
                        <MdClose size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-6 flex-1 overflow-y-auto custom-scrollbar">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex items-center justify-end gap-3">
                        {footer}
                    </div>
                )}
            </div>
        </Modal>
    );
}
