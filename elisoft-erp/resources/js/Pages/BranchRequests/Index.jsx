import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, usePage } from "@inertiajs/react";
import DataTable from "@/Components/DataDisplay/DataTable";
import CreateBranchRequestModal from "@/Components/Features/BranchRequests/CreateBranchRequestModal";
import ReviewBranchRequestModal from "@/Components/Features/BranchRequests/ReviewBranchRequestModal";
import { useMemo, useState, useEffect } from "react";
import {
    MdAdd,
    MdMoreVert,
    MdEmail,
    MdBusiness,
    MdSearch,
    MdRefresh,
    MdPendingActions,
    MdCheckCircle,
    MdCancel,
} from "react-icons/md";

export default function Index({ requests, filters }) {
    const { auth } = usePage().props;
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);

    // Handle auto-opening create modal from redirect if needed
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('action') === 'create') {
            setShowCreateModal(true);
        }
        if (params.get('review_id')) {
            const req = requests.data.find(r => r.id === params.get('review_id'));
            if (req) {
                setSelectedRequest(req);
                setShowReviewModal(true);
            }
        }
    }, [requests.data]);

    const [pagination, setPagination] = useState({
        pageIndex: requests.current_page - 1,
        pageSize: requests.per_page,
    });

    const handlePaginationChange = (updater) => {
        const nextState = typeof updater === "function" ? updater(pagination) : updater;
        setPagination(nextState);
        router.get(
            route("branch-requests.index"),
            {
                page: nextState.pageIndex + 1,
                per_page: nextState.pageSize,
                ...filters,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const columns = useMemo(
        () => [
            {
                header: "Proposed Branch",
                accessorKey: "proposed_name",
                cell: (info) => (
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-amber-50 text-amber-700 rounded-full flex items-center justify-center font-bold border border-amber-100">
                            <MdBusiness size={20} />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 leading-tight">
                                {info.getValue()}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                                Proposed by: {info.row.original.requester?.full_name}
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
                            {new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB' }).format(info.getValue())}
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
                            className="bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-50 transition-all shadow-sm"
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
        <AuthenticatedLayout>
            <Head title="Branch Expansion Requests" />

            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Expansion Pipeline</h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Track and approve new branch office proposals.
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-[#2d6a7f] hover:bg-[#255768] text-white px-5 py-2.5 rounded-lg font-bold transition-all shadow-md group"
                >
                    <MdAdd size={20} className="group-hover:scale-110 transition-transform" />
                    <span>Initiate Request</span>
                </button>
            </div>

            <DataTable
                data={requests.data}
                columns={columns}
                manualPagination={true}
                pageCount={requests.last_page}
                pagination={pagination}
                onPaginationChange={handlePaginationChange}
                noCardTitle={true}
            />

            <CreateBranchRequestModal
                show={showCreateModal}
                onClose={() => setShowCreateModal(false)}
            />

            {selectedRequest && (
                <ReviewBranchRequestModal
                    show={showReviewModal}
                    onClose={() => setShowReviewModal(false)}
                    request={selectedRequest}
                />
            )}
        </AuthenticatedLayout>
    );
}
