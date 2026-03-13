import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, useForm } from '@inertiajs/react';
import {
    MdArrowBack, MdBusinessCenter, MdDownload, MdEditDocument,
    MdCheck, MdClose, MdWarningAmber, MdAutorenew, MdHistory
} from 'react-icons/md';
import EditAgreementModal from '@/Components/Features/Agreements/EditAgreementModal';
import RenewAgreementModal from '@/Components/Features/Agreements/RenewAgreementModal';
import ConfirmationModal from '@/Components/Overlays/ConfirmationModal';

const TABS = ['Overview', 'Renewal Records', 'Agreement History'];

export default function Show({ agreement, can, hasPendingRenewal, agreementHistory }) {
    const { auth } = usePage().props;
    const [activeTab, setActiveTab] = useState('Overview');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showRenewModal, setShowRenewModal] = useState(false);
    const [showActionModal, setShowActionModal] = useState(false);
    const [actionType, setActionType] = useState(null);

    const { patch: patchStatus, processing: processingStatus, setData } = useForm({ status: '' });

    const handleStatusUpdate = (status) => {
        setActionType(status);
        setData('status', status);
        setShowActionModal(true);
    };

    const confirmStatusUpdate = () => {
        patchStatus(route('agreements.update-status', agreement.id), {
            preserveScroll: true,
            onSuccess: () => setShowActionModal(false),
        });
    };

    const getExpiryInfo = (endDateStr) => {
        const endDate = new Date(endDateStr);
        const diffDays = Math.ceil((endDate - new Date()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) return { text: 'Expired', color: 'text-red-700 bg-red-50 border-red-200' };
        if (diffDays <= 30) return { text: `${diffDays} days left (Critical)`, color: 'text-orange-700 bg-orange-50 border-orange-200' };
        if (diffDays <= 90) return { text: `${diffDays} days left (Warning)`, color: 'text-amber-700 bg-amber-50 border-amber-200' };
        return { text: `${diffDays} days left`, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    };

    const expiryInfo = agreement.auth_status === 'active' ? getExpiryInfo(agreement.end_date) : null;

    const statusBadge = (status) => {
        const map = {
            active:        'bg-emerald-50 text-emerald-700 border-emerald-200',
            pending_legal: 'bg-amber-50 text-amber-700 border-amber-200',
            scheduled:     'bg-blue-50 text-blue-700 border-blue-200',
            rejected:      'bg-red-50 text-red-700 border-red-200',
            renewed:       'bg-gray-50 text-gray-500 border-gray-200',
            expired:       'bg-gray-50 text-gray-500 border-gray-200',
            terminated:    'bg-gray-100 text-gray-700 border-gray-300',
        };
        const label = {
            pending_legal: 'Pending Legal', active: 'Active', scheduled: 'Scheduled',
            rejected: 'Rejected', renewed: 'Renewed', expired: 'Expired', terminated: 'Terminated',
        };
        return (
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${map[status] || map.pending_legal}`}>
                {label[status] || status}
            </span>
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Agreement ${agreement.agreement_id_code}`} />

            {/* Page header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <Link
                        href={route("agreements.index")}
                        className="flex items-center gap-1 text-sm font-bold text-[#2d6a7f] hover:underline mb-2"
                    >
                        <MdArrowBack /> Back to Agreements
                    </Link>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Agreement Details</h1>
                        {statusBadge(agreement.auth_status)}
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                        Ref No: <span className="font-mono font-bold text-gray-700">{agreement.agreement_id_code}</span>
                    </p>
                </div>

                <div className="flex items-center gap-3 flex-wrap">
                    {auth?.can?.updateOfficeRentAgreement && agreement.auth_status === 'pending_legal' && (
                        <button
                            onClick={() => setShowEditModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg font-bold hover:bg-gray-50 shadow-sm"
                        >
                            <MdEditDocument size={18} /> Modify Details
                        </button>
                    )}

                    {auth?.can?.authorizeAgreement && agreement.auth_status === 'pending_legal' && (
                        <>
                            <button
                                onClick={() => handleStatusUpdate('rejected')}
                                disabled={processingStatus}
                                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg font-bold hover:bg-red-100"
                            >
                                <MdClose size={18} /> Reject
                            </button>
                            <button
                                onClick={() => handleStatusUpdate('active')}
                                disabled={processingStatus}
                                className="flex items-center gap-2 px-4 py-2 bg-[#2d6a7f] text-white rounded-lg font-bold hover:bg-[#255768] shadow-md active:scale-95"
                            >
                                <MdCheck size={18} /> Approve & Activate
                            </button>
                        </>
                    )}

                    {can?.renew && !hasPendingRenewal && (
                        <button
                            onClick={() => setShowRenewModal(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-white border border-amber-700 rounded-lg font-bold hover:bg-amber-700 shadow-sm"
                        >
                            <MdAutorenew size={18} /> Renew Agreement
                        </button>
                    )}

                    {hasPendingRenewal && (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold">
                            <MdAutorenew size={14} /> Renewal Pending
                        </span>
                    )}
                </div>
            </div>

            {/* Horizontal Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex gap-0">
                    {TABS.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`px-5 py-3 text-sm font-bold border-b-2 transition-all ${
                                activeTab === tab
                                    ? 'border-[#2d6a7f] text-[#2d6a7f]'
                                    : 'border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>

            {/* ─── Tab: Overview ─── */}
            {activeTab === 'Overview' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <MdBusinessCenter className="text-[#2d6a7f]" />
                                Contract Information
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Assigned Branch</p>
                                    <p className="font-bold text-gray-800">{agreement.branch?.official_name || 'N/A'}</p>
                                </div>

                                {auth.user.branch_id !== agreement.branch_id && agreement.branch?.branch_manager && (
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Branch Manager</p>
                                        <p className="font-bold text-[#2d6a7f]">{agreement.branch.branch_manager.full_name}</p>
                                        <p className="text-[10px] text-gray-500">{agreement.branch.branch_manager.email}</p>
                                    </div>
                                )}

                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Monthly Rent</p>
                                    <p className="font-bold text-emerald-700">
                                        {new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB" }).format(agreement.monthly_rent)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Payment Cycle</p>
                                    <p className="font-bold text-gray-800 uppercase tracking-wide">{agreement.payment_cycle}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Start Date</p>
                                    <p className="font-medium text-gray-700">{new Date(agreement.start_date).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">End Date</p>
                                    <p className="font-medium text-gray-700">{new Date(agreement.end_date).toLocaleDateString()}</p>
                                </div>

                                {/* Expiry tracker only for active agreements */}
                                {expiryInfo && (
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Remaining Time</p>
                                        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border ${expiryInfo.color}`}>
                                            <MdWarningAmber size={12} />
                                            {expiryInfo.text}
                                        </div>
                                    </div>
                                )}

                                {agreement.auth_status === 'scheduled' && (
                                    <div>
                                        <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Status Note</p>
                                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold border bg-blue-50 text-blue-700 border-blue-200">
                                            Activates on {new Date(agreement.start_date).toLocaleDateString()}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {agreement.scanned_copy_path && (
                                <div className="mt-8 pt-6 border-t border-gray-100">
                                    <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-3">Scanned Document</p>
                                    <a
                                        href={`/storage/${agreement.scanned_copy_path}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors font-medium text-sm"
                                    >
                                        <MdDownload size={18} /> Download / View Document
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Landlord */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 h-fit">
                        <h2 className="text-lg font-bold text-gray-800 mb-4">Landlord Details</h2>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Full Name / Entity</p>
                                <p className="font-bold text-gray-800">{agreement.landlord?.full_name}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Contact Phone</p>
                                <p className="font-medium text-gray-700">{agreement.landlord?.contact_phone || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">TIN Number</p>
                                <p className="font-medium text-gray-700 font-mono">{agreement.landlord?.tin_number || 'N/A'}</p>
                            </div>
                            <div className="pt-4 border-t border-gray-100">
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Bank Name</p>
                                <p className="font-medium text-gray-700 mb-2">{agreement.landlord?.bank_name || 'N/A'}</p>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Account Number</p>
                                <p className="font-medium text-gray-700 font-mono tracking-wider">{agreement.landlord?.account_number || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ─── Tab: Renewal Records ─── */}
            {activeTab === 'Renewal Records' && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                            <MdAutorenew className="text-[#2d6a7f]" /> Renewal Requests
                        </h2>
                        <Link
                            href={route('agreement-renewals.index', agreement.id)}
                            className="text-xs font-bold text-[#2d6a7f] hover:underline"
                        >
                            View Full List →
                        </Link>
                    </div>
                    <p className="text-sm text-gray-500">
                        All renewal and amendment requests for this agreement. Click "View Full List" for the complete renewal history with detail views.
                    </p>
                </div>
            )}

            {/* ─── Tab: Agreement History ─── */}
            {activeTab === 'Agreement History' && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
                        <MdHistory className="text-[#2d6a7f]" /> Predecessor Agreements
                    </h2>

                    {(!agreementHistory || agreementHistory.length === 0) ? (
                        <div className="text-center py-10 text-gray-400">
                            <MdHistory size={40} className="mx-auto mb-2 opacity-30" />
                            <p className="text-sm font-medium">This is the original agreement — no prior history.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {agreementHistory.map((old, index) => (
                                <div key={old.id} className="flex items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors">
                                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-bold">
                                        {agreementHistory.length - index}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <p className="font-mono font-bold text-gray-800 text-sm">{old.agreement_id_code}</p>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                                old.auth_status === 'renewed' ? 'bg-gray-50 text-gray-500 border-gray-200' :
                                                old.auth_status === 'expired' ? 'bg-gray-50 text-gray-400 border-gray-200' :
                                                'bg-red-50 text-red-600 border-red-200'
                                            }`}>
                                                {old.auth_status}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {new Date(old.start_date).toLocaleDateString()} → {new Date(old.end_date).toLocaleDateString()}
                                            &nbsp;&nbsp;·&nbsp;&nbsp;
                                            ETB {Number(old.monthly_rent).toLocaleString()} / {old.payment_cycle}
                                        </p>
                                    </div>
                                    <Link
                                        href={route('agreements.show', old.id)}
                                        className="flex-shrink-0 text-xs font-bold text-[#2d6a7f] hover:underline"
                                    >
                                        View →
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <EditAgreementModal show={showEditModal} onClose={() => setShowEditModal(false)} agreement={agreement} />
            <RenewAgreementModal show={showRenewModal} onClose={() => setShowRenewModal(false)} agreement={agreement} />
            <ConfirmationModal
                show={showActionModal}
                onClose={() => setShowActionModal(false)}
                onConfirm={confirmStatusUpdate}
                processing={processingStatus}
                title={actionType === 'active' ? 'Approve Agreement' : 'Reject Agreement'}
                description={
                    actionType === 'active'
                        ? 'You are about to approve and activate this office rent agreement. This will notify the relevant departments.'
                        : 'Are you sure you want to reject this agreement? It will be marked as rejected and returned to the branch manager.'
                }
                itemLabel={agreement.agreement_id_code}
                confirmText={actionType === 'active' ? 'Approve & Activate' : 'Reject Agreement'}
                confirmColor={actionType === 'active' ? 'bg-[#2d6a7f]' : 'bg-red-600'}
                icon={actionType === 'active' ? MdCheck : MdClose}
                iconColor={actionType === 'active' ? 'text-[#2d6a7f]' : 'text-red-600'}
                iconBg={actionType === 'active' ? 'bg-blue-50' : 'bg-red-50'}
            />
        </AuthenticatedLayout>
    );
}
