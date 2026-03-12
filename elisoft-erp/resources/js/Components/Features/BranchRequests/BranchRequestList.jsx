import { useMemo, useState, useEffect } from "react";
import DataTable from "@/Components/DataDisplay/DataTable";
import { MdPendingActions, MdCheckCircle, MdCancel } from "react-icons/md";
import ReviewBranchRequestModal from "./ReviewBranchRequestModal";

export default function BranchRequestList({ requests, pagination, pageCount, onPaginationChange }) {
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showReviewModal, setShowReviewModal] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const reviewId = params.get('review_id');
        if (reviewId) {
            const req = requests.find(r => r.id === reviewId);
            if (req) {
                setSelectedRequest(req);
                setShowReviewModal(true);
            }
        }
    }, [requests]);

    const columns = useMemo(
        () => [
            {
                header: "Proposed Branch",
                accessorKey: "proposed_name",
                cell: (info) => (
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-amber-50 text-amber-700 rounded-full flex items-center justify-center font-bold border border-amber-100 shadow-inner">
                            <MdPendingActions size={20} />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 leading-tight">
                                {info.getValue()}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                                By: {info.row.original.requester?.full_name}
                            </p>
                        </div>
                    </div>
                ),
            },
            {
                header: "Budget & Location",
                accessorKey: "proposed_budget",
                cell: (info) => (
                    <div>
                        <p className="text-sm font-bold text-emerald-700">
                            ETB {Number(info.getValue()).toLocaleString()}
                        </p>
                        <p className="text-[11px] text-gray-500 truncate max-w-[200px]">
                            {info.row.original.geographic_location}
                        </p>
                    </div>
                ),
            },
            {
                header: "Status",
                accessorKey: "status",
                cell: (info) => {
                    const status = info.getValue();
                    const config = {
                        pending: { icon: MdPendingActions, class: "bg-amber-50 text-amber-700 border-amber-200" },
                        approved: { icon: MdCheckCircle, class: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                        rejected: { icon: MdCancel, class: "bg-red-50 text-red-700 border-red-200" },
                    };
                    const { icon: Icon, class: className } = config[status] || config.pending;
                    return (
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${className}`}>
                            <Icon size={14} />
                            {status}
                        </span>
                    );
                },
            },
            {
                header: "",
                id: "actions",
                cell: (info) => (
                    <div className="flex justify-end">
                        <button
                            onClick={() => {
                                setSelectedRequest(info.row.original);
                                setShowReviewModal(true);
                            }}
                            className="bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-50 transition-all shadow-sm hover:shadow-md active:scale-95"
                        >
                            Review Details
                        </button>
                    </div>
                ),
            },
        ],
        []
    );

    return (
        <div className="animate-in fade-in duration-500">
            <DataTable
                data={requests}
                columns={columns}
                noCardTitle={true}
                manualPagination={true}
                pageCount={pageCount}
                pagination={pagination}
                onPaginationChange={onPaginationChange}
            />

            {selectedRequest && (
                <ReviewBranchRequestModal
                    show={showReviewModal}
                    onClose={() => {
                        setShowReviewModal(false);
                        setSelectedRequest(null);
                    }}
                    request={selectedRequest}
                />
            )}
        </div>
    );
}
