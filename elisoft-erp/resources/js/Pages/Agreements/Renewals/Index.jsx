import React, { useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { MdArrowBack, MdRefresh, MdBusinessCenter } from 'react-icons/md';
import DataTable from '@/Components/DataDisplay/DataTable';

export default function Index({ agreement, renewals }) {
    const { auth } = usePage().props;
    const renewalData = renewals?.data ?? renewals ?? [];

    const columns = useMemo(
        () => [
            {
                header: 'Type',
                accessorKey: 'renewal_type',
                cell: (info) => (
                    <div className="flex items-center gap-2">
                        <MdRefresh className="text-[#2d6a7f]" size={18} />
                        <span className="font-bold text-gray-800">{info.getValue()}</span>
                    </div>
                ),
            },
            {
                header: 'Date Requested',
                accessorKey: 'renewal_date',
                cell: (info) => (
                    <span className="text-gray-600 font-medium">
                        {new Date(info.getValue()).toLocaleDateString()}
                    </span>
                ),
            },
            {
                header: 'New Rent & Cycle',
                accessorKey: 'renewalAgreement.monthly_rent',
                cell: (info) => {
                    const renewalAgreement = info.row.original.renewalAgreement;
                    return renewalAgreement ? (
                        <div>
                            <p className="text-sm font-bold text-emerald-700">
                                ETB {Number(renewalAgreement.monthly_rent).toLocaleString()}
                            </p>
                            <p className="text-[11px] text-gray-500 uppercase">
                                {renewalAgreement.payment_cycle}
                            </p>
                        </div>
                    ) : <span className="text-gray-400 text-xs">N/A</span>;
                },
            },
            {
                header: 'New Period',
                accessorKey: 'renewalAgreement.start_date',
                cell: (info) => {
                    const renewalAgreement = info.row.original.renewalAgreement;
                    return renewalAgreement ? (
                        <div className="text-xs text-gray-700">
                            {new Date(renewalAgreement.start_date).toLocaleDateString()} &rarr; {new Date(renewalAgreement.end_date).toLocaleDateString()}
                        </div>
                    ) : <span className="text-gray-400 text-xs">N/A</span>;
                },
            },
            {
                header: 'Status',
                accessorKey: 'status',
                cell: (info) => {
                    const status = info.getValue() || 'pending';
                    const colors = {
                        pending: 'bg-amber-50 text-amber-700 border-amber-200',
                        approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                        rejected: 'bg-red-50 text-red-700 border-red-200',
                    };
                    return (
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${colors[status] || colors.pending}`}>
                            {status}
                        </span>
                    );
                },
            },
            {
                header: '',
                id: 'actions',
                cell: (info) => (
                    <div className="flex justify-end pr-4">
                        <Link
                            href={route('agreement-renewals.show', { agreement: agreement.id, renewal: info.row.original.id })}
                            className="bg-white border border-gray-200 text-gray-700 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                        >
                            View Detail
                        </Link>
                    </div>
                ),
            },
        ],
        [agreement.id]
    );

    return (
        <AuthenticatedLayout>
            <Head title={`Renewals for ${agreement.agreement_id_code}`} />

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <Link
                        href={route("agreements.show", agreement.id)}
                        className="flex items-center gap-1 text-sm font-bold text-[#2d6a7f] hover:underline mb-2"
                    >
                        <MdArrowBack />
                        Back to Agreement
                    </Link>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            Renewal History
                        </h1>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                        Viewing all renewal and amendment requests for agreement <span className="font-mono font-bold text-gray-700">{agreement.agreement_id_code}</span>
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mt-6">
                <DataTable
                    data={renewalData}
                    columns={columns}
                />
            </div>
        </AuthenticatedLayout>
    );
}
