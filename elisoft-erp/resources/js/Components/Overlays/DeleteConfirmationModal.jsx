import { MdDeleteForever, MdWarning } from 'react-icons/md';
import Dialog from './Dialog';

/**
 * DeleteConfirmationModal component
 * A premium reusable confirmation dialog for destructive actions.
 */
export default function DeleteConfirmationModal({ 
    show, 
    onClose, 
    onConfirm, 
    title = "Confirm Deletion",
    description = "Are you sure you want to proceed? This action cannot be undone.",
    itemLabel = "this item",
    processing = false 
}) {
    return (
        <Dialog
            show={show}
            onClose={onClose}
            title={title}
            description={description}
            maxWidth="md"
            footer={
                <div className="flex items-center justify-end gap-3 w-full">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all font-semibold"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-all disabled:opacity-50 shadow-md shadow-red-600/20 group"
                    >
                        {processing ? (
                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <MdDeleteForever size={18} className="group-hover:scale-110 transition-transform" />
                        )}
                        <span>{processing ? 'Deleting...' : `Delete ${itemLabel}`}</span>
                    </button>
                </div>
            }
        >
            <div className="flex flex-col items-center text-center space-y-4 py-4">
                <div className="p-4 bg-red-50 text-red-600 rounded-full">
                    <MdWarning size={48} />
                </div>
                <div className="space-y-1">
                    <h4 className="text-base font-bold text-gray-800">Dangerous Action</h4>
                    <p className="text-sm text-gray-500 leading-relaxed px-4">
                        By confirming, you will permanently remove <span className="font-bold text-gray-700 bg-gray-100 px-1 rounded">{itemLabel}</span> from the system records.
                    </p>
                </div>
            </div>
        </Dialog>
    );
}
