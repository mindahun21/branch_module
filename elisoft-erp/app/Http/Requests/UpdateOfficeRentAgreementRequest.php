<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOfficeRentAgreementRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('agreement'));
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'agreement_id_code' => 'required|string|max:255|unique:office_rent_agreements,agreement_id_code,' . $this->route('agreement')->id,
            'monthly_rent' => 'required|numeric|min:0',
            'payment_cycle' => 'required|string|in:Monthly,Quarterly,Bi-Annually,Annually',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'scanned_copy' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:10240', // Optional on update
        ];
    }
}
