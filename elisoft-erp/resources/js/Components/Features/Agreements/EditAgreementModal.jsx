import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import Dialog from '@/Components/Overlays/Dialog';
import InputLabel from '@/Components/Shared/UI/InputLabel';
import TextInput from '@/Components/Shared/UI/TextInput';
import InputError from '@/Components/Shared/UI/InputError';
import { MdSave } from 'react-icons/md';

export default function EditAgreementModal({ show, onClose, agreement }) {
    // Format dates for input type="date"
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toISOString().split('T')[0];
    };

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: 'PATCH', // Simulate PATCH for multipart/form-data with file
        agreement_id_code: agreement?.agreement_id_code || '',
        monthly_rent: agreement?.monthly_rent || '',
        payment_cycle: agreement?.payment_cycle || 'Monthly',
        start_date: formatDate(agreement?.start_date),
        end_date: formatDate(agreement?.end_date),
        scanned_copy: null,
    });

    useEffect(() => {
        if (show && agreement) {
            setData({
                _method: 'PATCH',
                agreement_id_code: agreement.agreement_id_code,
                monthly_rent: agreement.monthly_rent,
                payment_cycle: agreement.payment_cycle,
                start_date: formatDate(agreement.start_date),
                end_date: formatDate(agreement.end_date),
                scanned_copy: null,
            });
        }
    }, [show, agreement]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('agreements.update', agreement.id), {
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
            title="Modify Agreement Details"
            description="Update specific terms and replace the scanned document if needed."
            maxWidth="2xl"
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
                        className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-[#2d6a7f] rounded-lg hover:bg-[#255768] transition-all disabled:opacity-50"
                    >
                        {processing ? 'Saving...' : (
                            <>
                                <MdSave size={18} />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-6 pb-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <InputLabel htmlFor="edit_agreement_id_code" value="Agreement ID / Reference No. *" />
                        <TextInput
                            id="edit_agreement_id_code"
                            value={data.agreement_id_code}
                            onChange={e => setData('agreement_id_code', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.agreement_id_code} className="mt-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <InputLabel htmlFor="edit_monthly_rent" value="Monthly Rent (ETB) *" />
                            <TextInput
                                id="edit_monthly_rent"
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
                            <InputLabel htmlFor="edit_payment_cycle" value="Payment Cycle *" />
                            <select
                                id="edit_payment_cycle"
                                value={data.payment_cycle}
                                onChange={e => setData('payment_cycle', e.target.value)}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm"
                                required
                            >
                                <option value="Monthly">Monthly</option>
                                <option value="Quarterly">Quarterly</option>
                                <option value="Bi-Annually">Semi-Annually</option>
                                <option value="Annually">Annually</option>
                            </select>
                            <InputError message={errors.payment_cycle} className="mt-2" />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_start_date" value="Start Date *" />
                        <TextInput
                            id="edit_start_date"
                            type="date"
                            value={data.start_date}
                            onChange={e => setData('start_date', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.start_date} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="edit_end_date" value="End Date / Expiry *" />
                        <TextInput
                            id="edit_end_date"
                            type="date"
                            value={data.end_date}
                            onChange={e => setData('end_date', e.target.value)}
                            className="mt-1 block w-full"
                            required
                        />
                        <InputError message={errors.end_date} className="mt-2" />
                    </div>

                    <div className="md:col-span-2 mt-2 pt-4 border-t border-gray-100">
                         <InputLabel htmlFor="edit_scanned_copy" value="Replace Scanned Document (Optional)" />
                         <input
                            id="edit_scanned_copy"
                            type="file"
                            accept=".pdf,image/*"
                            onChange={e => setData('scanned_copy', e.target.files[0])}
                            className="mt-2 block w-full text-sm text-gray-500
                                file:mr-4 file:py-2.5 file:px-4
                                file:rounded-xl file:border-0
                                file:text-sm file:font-bold
                                file:bg-blue-50 file:text-[#2d6a7f]
                                hover:file:bg-blue-100 cursor-pointer"
                         />
                         <p className="text-[10px] text-gray-400 mt-1">Leave blank to keep the existing document. Maximum size 10MB.</p>
                         <InputError message={errors.scanned_copy} className="mt-2" />
                    </div>
                </div>
            </form>
        </Dialog>
    );
}
