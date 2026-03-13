<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOfficeRentAgreementRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\OfficeRentAgreement::class);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Agreement Fields
            'agreement_id_code' => 'nullable|string|max:255|unique:office_rent_agreements,agreement_id_code',
            'monthly_rent' => 'required|numeric|min:0',
            'payment_cycle' => 'required|string|in:Monthly,Quarterly,Bi-Annually,Annually',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'scanned_copy' => 'required|file|mimes:pdf,jpg,jpeg,png|max:10240', // 10MB max

            // Landlord Fields
            'landlord_full_name' => 'required|string|max:255',
            'landlord_tin_number' => 'required|string|max:50', // TIN is now required for unique identification
            'landlord_account_number' => 'nullable|string|max:100',
            'landlord_bank_name' => 'nullable|string|max:255',
            'landlord_contact_phone' => 'nullable|string|max:50',
        ];
    }
}
