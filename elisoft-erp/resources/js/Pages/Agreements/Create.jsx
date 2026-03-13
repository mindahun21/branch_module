import React from 'react';
import { useForm, Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/Shared/UI/InputLabel';
import TextInput from '@/Components/Shared/UI/TextInput';
import InputError from '@/Components/Shared/UI/InputError';
import { MdSave, MdArrowBack } from 'react-icons/md';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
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
        post(route('agreements.store'));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Prepare New Agreement" />

            <div className="mb-6">
                <a
                    href={route('agreements.index')}
                    className="flex items-center gap-1 text-sm font-bold text-[#2d6a7f] hover:underline mb-2 w-fit"
                >
                    <MdArrowBack />
                    Back to Agreements
                </a>
                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                    Prepare New Agreement
                </h1>
                <p className="text-gray-500 text-sm mt-1">
                    Enter the contract details and the associated landlord info to register this branch.
                </p>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden max-w-4xl">
                <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-8">
                    
                    {/* Landlord Details Section */}
                    <fieldset className="border border-gray-200 rounded-xl p-5 md:p-6 bg-gray-50/50">
                        <legend className="px-4 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-full py-1.5 shadow-sm">
                            Landlord Information
                        </legend>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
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

                            <div className="grid grid-cols-2 gap-4">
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
                    <fieldset className="border border-gray-200 rounded-xl p-5 md:p-6 bg-white">
                        <legend className="px-4 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-full py-1.5 shadow-sm">
                            Contract Details
                        </legend>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
                            <div>
                                <InputLabel htmlFor="agreement_id_code" value="Agreement ID / Reference No. (Auto-fills if empty)" />
                                <TextInput
                                    id="agreement_id_code"
                                    value={data.agreement_id_code}
                                    onChange={e => setData('agreement_id_code', e.target.value)}
                                    className="mt-1 block w-full"
                                    placeholder="e.g. AG-2026-00001"
                                />
                                <InputError message={errors.agreement_id_code} className="mt-2" />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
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
                                 <p className="text-[11px] text-gray-400 mt-1">Maximum size 10MB.</p>
                                 <InputError message={errors.scanned_copy} className="mt-2" />
                            </div>
                        </div>
                    </fieldset>

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex items-center gap-2 px-8 py-3 text-sm font-bold text-white bg-[#2d6a7f] rounded-xl hover:bg-[#255768] transition-all disabled:opacity-50 shadow-md shadow-[#2d6a7f]/20 hover:shadow-lg hover:-translate-y-0.5"
                        >
                            {processing ? 'Saving...' : (
                                <>
                                    <MdSave size={20} />
                                    Save Agreement
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
