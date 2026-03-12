import { useForm } from '@inertiajs/react';
import Dialog from '@/Components/Overlays/Dialog';
import UserDetailsForm from './Partials/UserDetailsForm';
import RoleAssignmentForm from './Partials/RoleAssignmentForm';
import { MdSave } from 'react-icons/md';

/**
 * CreateUserModal component
 * Handles the creation of a new user account with role-branch dependency logic.
 */
export default function CreateUserModal({ show, onClose, roles, branches }) {
    // Initializing the form with essential fields
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        full_name: '',
        email: '',
        role: '',
        branch_id: '',
        phone_number: '',
    });

    /**
     * Handle form submission to the Laravel backend
     */
    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        
        console.log('Submitting user account creation...', data);
        
        post(route('users.store'), {
            onSuccess: () => {
                console.log('Account created successfully!');
                reset();
                onClose();
            },
            onError: (err) => {
                console.error('Submission failed with errors:', err);
            },
            onFinish: () => {
                console.log('Request completed.');
            }
        });
    };

    /**
     * Cleanly close the modal and reset all state
     */
    const handleClose = () => {
        clearErrors();
        reset();
        onClose();
    };

    // Modal Footer Actions
    const modalFooter = (
        <div className="flex items-center justify-end gap-3 w-full">
            <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-all shadow-sm"
            >
                Cancel
            </button>
            <button
                type="submit"
                form="createUserForm"
                disabled={processing}
                className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-[#2d6a7f] rounded-lg hover:bg-[#255768] transition-all disabled:opacity-50 shadow-md shadow-[#2d6a7f]/20 group"
            >
                {processing ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    <MdSave size={18} className="group-hover:scale-110 transition-transform" />
                )}
                <span>{processing ? 'Creating...' : 'Create Account'}</span>
            </button>
        </div>
    );

    return (
        <Dialog
            show={show}
            onClose={handleClose}
            title="Create New User"
            description="Add a new member to the organization with specific roles and branch access."
            maxWidth="2xl"
            footer={modalFooter}
        >
            <form id="createUserForm" onSubmit={handleSubmit} className="divide-y divide-gray-50">
                {/* 1. Basic User Details (Shared Logic) */}
                <UserDetailsForm 
                    data={data} 
                    setData={setData} 
                    errors={errors} 
                />

                {/* 2. Role & Branch Assignment (Business Logic Enforcement) */}
                <RoleAssignmentForm 
                    data={data} 
                    setData={setData} 
                    errors={errors} 
                    roles={roles} 
                    branches={branches} 
                />
            </form>
        </Dialog>
    );
}
