import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { MdArrowBack, MdDownload, MdCheck, MdClose, MdAutorenew, MdBusinessCenter } from 'react-icons/md';
import ConfirmationModal from '@/Components/Overlays/ConfirmationModal';

export default function Show({ originalAgreement, renewal }) {
    const { auth } = usePage().props;
    const newAgreement = renewal.renewal_agreement; // from Eloquent relation
    const [showActionModal, setShowActionModal] = useState(false);
    const [actionType, setActionType] = useState(null); // 'approve' or 'reject'

    // Setup form for Approval/Rejection action
    const { patch: patchAction, processing } = useForm();

    const handleAction = (type) => {
        setActionType(type);
        setShowActionModal(true);
    };

    const confirmAction = () => {
        const routeName = actionType === 'approve' 
            ? 'agreement-renewals.approve' 
            : 'agreement-renewals.reject';
            
        patchAction(route(routeName, renewal.id), {
            preserveScroll: true,
            onSuccess: () => setShowActionModal(false),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title={`Renewal ${newAgreement?.agreement_id_code}`} />

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <Link
                        href={route("agreement-renewals.index", originalAgreement.id)}
                        className="flex items-center gap-1 text-sm font-bold text-[#2d6a7f] hover:underline mb-2"
                    >
                        <MdArrowBack />
                        Back to Renewals
                    </Link>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                            Renewal Details
                        </h1>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                            renewal.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            renewal.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                            {renewal.status || 'pending'}
                        </span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                        Reviewing {renewal.renewal_type} for Agreement <span className="font-mono font-bold text-gray-700">{originalAgreement.agreement_id_code}</span>
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {auth?.can?.authorizeAgreement && renewal.status === 'pending' && (
                        <>
                            <button
                                onClick={() => handleAction('reject')}
                                disabled={processing}
                                className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg font-bold hover:bg-red-100"
                            >
                                <MdClose size={18} />
                                Reject Renewal
                            </button>
                            <button
                                onClick={() => handleAction('approve')}
                                disabled={processing}
                                className="flex items-center gap-2 px-5 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-md transition-transform active:scale-95"
                            >
                                <MdCheck size={18} />
                                Approve & Replace Target
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column: Original Agreement */}
                <div className="bg-gray-50 rounded-3xl border border-gray-200 shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                        <MdBusinessCenter size={120} />
                    </div>
                    <h2 className="text-lg font-bold text-gray-600 mb-4 pb-2 border-b border-gray-200">
                        Original Agreement
                    </h2>
                    
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Ref No</p>
                                <p className="font-mono text-sm font-bold text-gray-700">{originalAgreement.agreement_id_code}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Branch</p>
                                <p className="text-sm font-bold text-gray-700">{originalAgreement.branch?.official_name || 'N/A'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Rent</p>
                                <p className="text-sm font-bold text-gray-700">ETB {Number(originalAgreement.monthly_rent).toLocaleString()} / {originalAgreement.payment_cycle}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">Period</p>
                                <p className="text-sm font-medium text-gray-700">{new Date(originalAgreement.start_date).toLocaleDateString()} &rarr; {new Date(originalAgreement.end_date).toLocaleDateString()}</p>
                            </div>
                        </div>

                        {originalAgreement.scanned_copy_path && (
                            <div className="pt-4 mt-2">
                                <a 
                                    href={`/storage/${originalAgreement.scanned_copy_path}`} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium text-xs shadow-sm"
                                >
                                    <MdDownload size={16} />
                                    View Original Contract
                                </a>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Proposed Renewal */}
                <div className="bg-white rounded-3xl border-2 border-amber-200 shadow-sm p-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                        <MdAutorenew size={120} className="text-amber-500" />
                    </div>
                    <h2 className="text-lg font-bold text-amber-800 mb-4 pb-2 border-b border-amber-100 flex items-center justify-between">
                        <span>Proposed Request <span className="text-sm font-medium tracking-normal text-amber-600 bg-amber-100 px-2 py-0.5 rounded ml-2">{renewal.renewal_type}</span></span>
                    </h2>
                    
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-[10px] text-amber-600/70 uppercase font-bold tracking-wider mb-1">New Ref No</p>
                                <p className="font-mono text-sm font-bold text-gray-800">{newAgreement?.agreement_id_code}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-amber-600/70 uppercase font-bold tracking-wider mb-1">Date Requested</p>
                                <p className="text-sm font-bold text-gray-800">{new Date(renewal.renewal_date).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-[10px] text-amber-600/70 uppercase font-bold tracking-wider mb-1">New Rent</p>
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-bold text-gray-800">ETB {Number(newAgreement?.monthly_rent).toLocaleString()} / {newAgreement?.payment_cycle}</p>
                                    {renewal.rent_change_percentage != 0 && (
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${renewal.rent_change_percentage > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                            {renewal.rent_change_percentage > 0 ? '+' : ''}{Number(renewal.rent_change_percentage).toFixed(1)}%
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] text-amber-600/70 uppercase font-bold tracking-wider mb-1">New Period</p>
                                <p className="text-sm font-medium text-gray-800">{new Date(newAgreement?.start_date).toLocaleDateString()} &rarr; {new Date(newAgreement?.end_date).toLocaleDateString()}</p>
                            </div>
                        </div>

                        {renewal.notes && (
                            <div className="pt-2">
                                <p className="text-[10px] text-amber-600/70 uppercase font-bold tracking-wider mb-1">Justification / Notes</p>
                                <p className="text-sm text-gray-700 bg-amber-50 p-3 rounded-lg border border-amber-100 italic">{renewal.notes}</p>
                            </div>
                        )}

                        {newAgreement?.scanned_copy_path && (
                            <div className="pt-4 mt-2 border-t border-amber-100">
                                <a 
                                    href={`/storage/${newAgreement.scanned_copy_path}`} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors font-medium text-xs shadow-sm"
                                >
                                    <MdDownload size={16} />
                                    View New Contract
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <ConfirmationModal
                show={showActionModal}
                onClose={() => setShowActionModal(false)}
                onConfirm={confirmAction}
                processing={processing}
                title={actionType === 'approve' ? 'Approve Renewal' : 'Reject Renewal'}
                description={
                    actionType === 'approve' 
                        ? 'You are about to approve this renewal request. This will activate the new agreement and mark the previous one as renewed.'
                        : 'Are you sure you want to reject this renewal request? The new agreement will be marked as rejected.'
                }
                itemLabel={newAgreement?.agreement_id_code}
                confirmText={actionType === 'approve' ? 'Approve Renewal' : 'Reject Renewal'}
                confirmColor={actionType === 'approve' ? 'bg-emerald-600' : 'bg-red-600'}
                icon={actionType === 'approve' ? MdCheck : MdClose}
                iconColor={actionType === 'approve' ? 'text-emerald-600' : 'text-red-600'}
                iconBg={actionType === 'approve' ? 'bg-emerald-50' : 'bg-red-50'}
            />
        </AuthenticatedLayout>
    );
}
