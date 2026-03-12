import Dialog from "./Dialog";

/**
 * ConfirmationModal component
 * A premium reusable confirmation dialog for general actions (e.g. Restore, Approve).
 */
export default function ConfirmationModal({
    show,
    onClose,
    onConfirm,
    title,
    description,
    itemLabel,
    confirmText = "Confirm",
    confirmColor = "bg-[#2d6a7f]",
    icon: Icon,
    iconColor = "text-[#2d6a7f]",
    iconBg = "bg-blue-50",
    processing = false,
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
                        className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all font-semibold"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={processing}
                        className={`flex items-center gap-2 px-6 py-2 text-sm font-bold text-white ${confirmColor} rounded-lg hover:opacity-90 transition-all disabled:opacity-50 shadow-md group`}
                    >
                        {processing ? (
                            <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            Icon && (
                                <Icon
                                    size={18}
                                    className="group-hover:scale-110 transition-transform"
                                />
                            )
                        )}
                        <span>
                            {processing ? "Processing..." : confirmText}
                        </span>
                    </button>
                </div>
            }
        >
            <div className="flex flex-col items-center text-center space-y-4 py-4">
                {Icon && (
                    <div className={`p-4 ${iconBg} ${iconColor} rounded-full`}>
                        <Icon size={48} />
                    </div>
                )}
                <div className="space-y-1">
                    <h4 className="text-base font-bold text-gray-800">
                        {title}
                    </h4>
                    <p className="text-sm text-gray-500 leading-relaxed px-4">
                        {description}{" "}
                        <span className="font-bold text-gray-700 bg-gray-100 px-1 rounded">
                            {itemLabel}
                        </span>
                    </p>
                </div>
            </div>
        </Dialog>
    );
}
