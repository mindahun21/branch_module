import React, { useState } from 'react';
import { useForm } from '@inertiajs/react';
import Dialog from '@/Components/Overlays/Dialog';
import InputLabel from '@/Components/Shared/UI/InputLabel';
import TextInput from '@/Components/Shared/UI/TextInput';
import InputError from '@/Components/Shared/UI/InputError';
import { MdSave } from 'react-icons/md';

export default function CreateAgreementModal({ show, onClose }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        // Landlord Info
        landlord_full_name: '',
        landlord_tin_number: '',
        landlord_account_number: '',
        landlord_bank_name: '',
        landlord_contact_phone: '',
        
        // Agreement Info
        agreement_id_code: '',
        monthly_rent: '',
        payment_cycle: 'Monthly',
        start_date: '',
        end_date: '',
        scanned_copy: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        // Since we are uploading a file, Inertia handles multipart/form-data automatically 
        // if file objects are present in the data.
        post(route('agreements.store'), {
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
            title="Prepare New Agreement"
            description="Enter the contract details and the associated landlord info."
            maxWidth="3xl"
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
                                Save Agreement
                            </>
                        )}
                    </button>
                </div>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-8 pb-4">
                
                {/* Landlord Details Section */}
                <fieldset className="border border-gray-200 rounded-xl p-5 bg-gray-50/50">
                    <legend className="px-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-full py-1">
                        Landlord Information
                    </legend>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                        <div>
                            <InputLabel htmlFor="landlord_full_name" value="Full Name / Company Name *" />
                            <TextInput
                                id="landlord_full_name"
                                value={data.landlord_full_name}
                                onChange={e => setData('landlord_full_name', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.landlord_full_name} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="landlord_contact_phone" value="Contact Phone" />
                            <TextInput
                                id="landlord_contact_phone"
                                value={data.landlord_contact_phone}
                                onChange={e => setData('landlord_contact_phone', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={errors.landlord_contact_phone} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="landlord_tin_number" value="TIN Number" />
                            <TextInput
                                id="landlord_tin_number"
                                value={data.landlord_tin_number}
                                onChange={e => setData('landlord_tin_number', e.target.value)}
                                className="mt-1 block w-full"
                            />
                            <InputError message={errors.landlord_tin_number} className="mt-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="landlord_bank_name" value="Bank Name" />
                                <TextInput
                                    id="landlord_bank_name"
                                    value={data.landlord_bank_name}
                                    onChange={e => setData('landlord_bank_name', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.landlord_bank_name} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="landlord_account_number" value="Account Number" />
                                <TextInput
                                    id="landlord_account_number"
                                    value={data.landlord_account_number}
                                    onChange={e => setData('landlord_account_number', e.target.value)}
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.landlord_account_number} className="mt-2" />
                            </div>
                        </div>
                    </div>
                </fieldset>

                {/* Agreement Details Section */}
                <fieldset className="border border-gray-200 rounded-xl p-5 bg-white">
                    <legend className="px-3 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-full py-1">
                        Contract Details
                    </legend>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                        <div>
                            <InputLabel htmlFor="agreement_id_code" value="Agreement ID / Reference No. *" />
                            <TextInput
                                id="agreement_id_code"
                                value={data.agreement_id_code}
                                onChange={e => setData('agreement_id_code', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.agreement_id_code} className="mt-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <InputLabel htmlFor="monthly_rent" value="Monthly Rent (ETB) *" />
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
                                <InputLabel htmlFor="payment_cycle" value="Payment Cycle *" />
                                <select
                                    id="payment_cycle"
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
                            <InputLabel htmlFor="start_date" value="Start Date *" />
                            <TextInput
                                id="start_date"
                                type="date"
                                value={data.start_date}
                                onChange={e => setData('start_date', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.start_date} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="end_date" value="End Date / Expiry *" />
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

                        <div className="md:col-span-2 mt-2">
                             <InputLabel htmlFor="scanned_copy" value="Scanned Contract Document (PDF, Image) *" />
                             <input
                                id="scanned_copy"
                                type="file"
                                accept=".pdf,image/*"
                                onChange={e => setData('scanned_copy', e.target.files[0])}
                                className="mt-2 block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2.5 file:px-4
                                    file:rounded-xl file:border-0
                                    file:text-sm file:font-bold
                                    file:bg-blue-50 file:text-[#2d6a7f]
                                    hover:file:bg-blue-100 cursor-pointer"
                                required
                             />
                             <p className="text-[10px] text-gray-400 mt-1">Maximum size 10MB.</p>
                             <InputError message={errors.scanned_copy} className="mt-2" />
                        </div>
                    </div>
                </fieldset>
            </form>
        </Dialog>
    );
}
