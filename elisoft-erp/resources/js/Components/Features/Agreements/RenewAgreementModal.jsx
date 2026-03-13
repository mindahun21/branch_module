import React from 'react';
import { useForm } from '@inertiajs/react';
import Dialog from '@/Components/Overlays/Dialog';
import InputLabel from '@/Components/Shared/UI/InputLabel';
import TextInput from '@/Components/Shared/UI/TextInput';
import InputError from '@/Components/Shared/UI/InputError';
import { MdSave } from 'react-icons/md';

export default function RenewAgreementModal({ show, onClose, agreement }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        renewal_type: 'Standard Renewal',
        agreement_id_code: agreement?.agreement_id_code + '-R',
        monthly_rent: agreement?.monthly_rent || '',
        payment_cycle: agreement?.payment_cycle || 'Monthly',
        // start_date is handled by backend (day after old agreement ends)
        end_date: '',
        scanned_copy: null,
        notes: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('agreements.renew', agreement.id), {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    const handleClose = () => {
        clearErrors();
        reset();
        onClose();
    };

    return (
        <Dialog
            show={show}
            onClose={handleClose}
            title="Renew Office Rent Agreement"
            description={`Prepare a renewal request for agreement ${agreement?.agreement_id_code}.`}
            maxWidth="md"
            footer={
                <div className="flex justify-end gap-3 w-full">
                    <button
                        onClick={handleClose}
                        type="button"
                        className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={processing}
                        className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-amber-600 rounded-lg hover:bg-amber-700 transition-all disabled:opacity-50"
                    >
                        {processing ? 'Submitting...' : (
                            <>
                                <MdSave size={18} />
                                Submit Renewal
                            </>
                        )}
                    </button>
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-6 pb-4">
                
                <div className="bg-amber-50 rounded-xl p-4 text-sm text-amber-800 border border-amber-200">
                    <p>Current agreement period: <strong>{new Date(agreement?.start_date).toLocaleDateString()}</strong> to <strong>{new Date(agreement?.end_date).toLocaleDateString()}</strong></p>
                    <p>Current rent: <strong>ETB {Number(agreement?.monthly_rent).toLocaleString()}</strong></p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <InputLabel htmlFor="renewal_type" value="Renewal Type *" />
                        <select
                            id="renewal_type"
                            value={data.renewal_type}
                            onChange={e => setData('renewal_type', e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600 text-sm"
                            required
                        >
                            <option value="Standard Renewal">Standard Renewal</option>
                            <option value="Amendment">Amendment (Mid-term changes)</option>
                        </select>
                        <InputError message={errors.renewal_type} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="agreement_id_code" value="New Agreement ID / Reference No. *" />
                        <TextInput
                            id="agreement_id_code"
                            value={data.agreement_id_code}
                            onChange={e => setData('agreement_id_code', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.agreement_id_code} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="monthly_rent" value="New Monthly Rent (ETB) *" />
                        <TextInput
                            id="monthly_rent"
                            type="number"
                            min="0"
                            value={data.monthly_rent}
                            onChange={e => setData('monthly_rent', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.monthly_rent} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="payment_cycle" value="New Payment Cycle *" />
                        <select
                            id="payment_cycle"
                            value={data.payment_cycle}
                            onChange={e => setData('payment_cycle', e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-amber-600 focus:ring-amber-600 text-sm"
                            required
                        >
                            <option value="Monthly">Monthly</option>
                            <option value="Quarterly">Quarterly</option>
                            <option value="Bi-Annually">Semi-Annually</option>
                            <option value="Annually">Annually</option>
                        </select>
                        <InputError message={errors.payment_cycle} className="mt-2" />
                    </div>

                    <div className="md:col-span-2">
                        <div className="bg-gray-50 border border-gray-100 rounded-lg p-3 text-xs text-gray-500 mb-2">
                            The new agreement will automatically start on <b>{new Date(new Date(agreement?.end_date).getTime() + 86400000).toLocaleDateString()}</b> (the day after the current one ends).
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="end_date" value="New End Date / Expiry *" />
                        <TextInput
                            id="end_date"
                            type="date"
                            value={data.end_date}
                            onChange={e => setData('end_date', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.end_date} className="mt-2" />
                    </div>

                    <div className="md:col-span-2">
                        <InputLabel htmlFor="notes" value="Notes / Justification (Optional)" />
                        <textarea
                            id="notes"
                            value={data.notes}
                            onChange={e => setData('notes', e.target.value)}
                            className="mt-1 block w-full border-gray-300 focus:border-amber-600 focus:ring-amber-600 rounded-md shadow-sm text-sm"
                            rows={3}
                        />
                        <InputError message={errors.notes} className="mt-2" />
                    </div>

                    <div className="md:col-span-2">
                            <InputLabel htmlFor="scanned_copy" value="Scanned New Contract Document (PDF, Image) *" />
                            <input
                            id="scanned_copy"
                            type="file"
                            accept=".pdf,image/*"
                            onChange={e => setData('scanned_copy', e.target.files[0])}
                            className="mt-2 block w-full text-sm text-gray-500
                                file:mr-4 file:py-2.5 file:px-4
                                file:rounded-xl file:border-0
                                file:text-sm file:font-bold
                                file:bg-amber-50 file:text-amber-700
                                hover:file:bg-amber-100 cursor-pointer"
                            required
                            />
                            <p className="text-[10px] text-gray-400 mt-1">Maximum size 10MB.</p>
                            <InputError message={errors.scanned_copy} className="mt-2" />
                    </div>
                </div>
            </form>
        </Dialog>
    );
}
