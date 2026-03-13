import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, router } from '@inertiajs/react';
import { MdAdd, MdBusinessCenter, MdWarningAmber, MdHistory } from 'react-icons/md';
import DataTable from '@/Components/DataDisplay/DataTable';
import CreateAgreementModal from '@/Components/Features/Agreements/CreateAgreementModal';
import { useState, useMemo } from 'react';

export default function Index({ agreements, hasActiveAgreement, currentFilter }) {
    const { auth } = usePage().props;

    const agreementData = agreements?.data ?? agreements ?? [];

    const getExpiryInfo = (endDateStr) => {
        const endDate = new Date(endDateStr);
        const today = new Date();
        const diffTime = endDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let colorClass = 'text-emerald-700 bg-emerald-50 border-emerald-200';
        let label = `${diffDays} days left`;

        if (diffDays <= 0) {
            colorClass = 'text-red-700 bg-red-50 border-red-200';
            label = 'Expired';
        } else if (diffDays <= 30) {
            colorClass = 'text-orange-700 bg-orange-50 border-orange-200';
            label = `${diffDays}d (Critical)`;
        } else if (diffDays <= 90) {
            colorClass = 'text-amber-700 bg-amber-50 border-amber-200';
            label = `${diffDays}d (Warning)`;
        }

        return { diffDays, colorClass, label };
    };

    const statusColors = {
        pending_legal: 'bg-amber-50 text-amber-700 border-amber-200',
        active:        'bg-emerald-50 text-emerald-700 border-emerald-200',
        scheduled:     'bg-blue-50 text-blue-700 border-blue-200',
        rejected:      'bg-red-50 text-red-700 border-red-200',
        renewed:       'bg-gray-50 text-gray-500 border-gray-200',
        expired:       'bg-gray-50 text-gray-500 border-gray-200',
        terminated:    'bg-gray-100 text-gray-700 border-gray-300',
    };

    const statusLabel = (status) => {
        const map = {
            pending_legal: 'Pending Legal',
            active:        'Active',
            scheduled:     'Scheduled',
            rejected:      'Rejected',
            renewed:       'Renewed',
            expired:       'Expired',
            terminated:    'Terminated',
        };
        return map[status] || status;
    };

    const columns = useMemo(
        () => [
            {
                header: 'Agreement Code',
                accessorKey: 'agreement_id_code',
                cell: (info) => (
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-blue-50 text-blue-700 rounded-full flex items-center justify-center font-bold border border-blue-100 shadow-inner">
                            <MdBusinessCenter size={20} />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 leading-tight">
                                {info.getValue()}
                            </p>
                            <p className="text-[11px] text-gray-400 mt-0.5">
                                Branch: {info.row.original.branch?.official_name || 'N/A'}
                            </p>
                        </div>
                    </div>
                ),
            },
            {
                header: 'Rent & Cycle',
                accessorKey: 'monthly_rent',
                cell: (info) => (
                    <div>
                        <p className="text-sm font-bold text-gray-800">
                            ETB {Number(info.getValue()).toLocaleString()}
                        </p>
                        <p className="text-[11px] text-gray-500 uppercase tracking-wider">
                            {info.row.original.payment_cycle}
                        </p>
                    </div>
                ),
            },
            {
                header: 'Status',
                accessorKey: 'auth_status',
                cell: (info) => {
                    const status = info.getValue() || 'pending_legal';
                    return (
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusColors[status] || statusColors.pending_legal}`}>
                            {statusLabel(status)}
                        </span>
                    );
                },
            },
            {
                header: 'Expiry Tracking',
                accessorKey: 'end_date',
                cell: (info) => {
                    const status = info.row.original.auth_status;
                    // Only show expiry tracker for truly active agreements
                    if (status !== 'active') {
                        if (status === 'scheduled') {
                            const startDate = new Date(info.row.original.start_date).toLocaleDateString();
                            return (
                                <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                    Activates {startDate}
                                </span>
                            );
                        }
                        return <span className="text-gray-300 text-xs">—</span>;
                    }
                    const endDate = info.getValue();
                    if (!endDate) return <span className="text-gray-400 text-xs">N/A</span>;
                    const { diffDays, colorClass, label } = getExpiryInfo(endDate);
                    return (
                        <div className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 ${colorClass} w-max`}>
                            {diffDays <= 90 && diffDays > 0 && <MdWarningAmber size={13} />}
                            <p className="text-xs font-bold font-mono">{label}</p>
                        </div>
                    );
                }
            },
            {
                header: '',
                id: 'actions',
                cell: (info) => (
                    <div className="flex justify-end pr-4">
                        <Link
                            href={route('agreements.show', info.row.original.id)}
                            className="bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            View Details
                        </Link>
                    </div>
                ),
            },
        ],
        []
    );

    const switchFilter = (filter) => {
        router.get(route('agreements.index'), { status: filter }, { preserveState: true, replace: true });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Office Rent Agreements" />

            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        Office Rent Agreements
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Track and manage all branch rental contracts and their lifecycles.
                    </p>
                </div>

                {auth?.can?.createOfficeRentAgreement && !hasActiveAgreement && (
                    <Link
                        href={route("agreements.create")}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[#2d6a7f] text-white rounded-xl font-bold hover:bg-[#255768] transition-all shadow-md shadow-[#2d6a7f]/20 hover:shadow-lg hover:-translate-y-0.5"
                    >
                        <MdAdd size={20} />
                        <span>Prepare New Agreement</span>
                    </Link>
                )}
            </div>

            {/* Filter tabs */}
            <div className="flex items-center gap-2 mb-4">
                <button
                    onClick={() => switchFilter('live')}
                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all border ${
                        currentFilter !== 'history'
                            ? 'bg-[#2d6a7f] text-white border-[#2d6a7f] shadow-sm'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                >
                    Live Agreements
                </button>
                <button
                    onClick={() => switchFilter('history')}
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-bold transition-all border ${
                        currentFilter === 'history'
                            ? 'bg-gray-800 text-white border-gray-800 shadow-sm'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                >
                    <MdHistory size={16} />
                    History
                </button>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                <DataTable
                    data={agreementData}
                    columns={columns}
                />
            </div>
        </AuthenticatedLayout>
    );
}
