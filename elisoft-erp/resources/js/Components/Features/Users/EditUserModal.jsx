import { useForm } from '@inertiajs/react';
import Dialog from '@/Components/Overlays/Dialog';
import RoleAssignmentForm from './Partials/RoleAssignmentForm';
import { MdSave } from 'react-icons/md';
import { useEffect } from 'react';

/**
 * EditUserModal component
 * Handles updating an existing user's organizational context (Role/Branch).
 */
export default function EditUserModal({ show, onClose, user, roles, branches }) {
    // Managers only assign roles and branches. 
    // Users manage their own profile details.
    const { data, setData, put, processing, errors, reset, clearErrors } = useForm({
        role: '',
        branch_id: '',
    });

    // Populate form data when user prop changes
    useEffect(() => {
        if (user) {
            setData({
                role: user.roles?.[0]?.name || '',
                branch_id: user.branch_id || '',
                is_active: user.is_active ?? true,
            });
        }
    }, [user]);

    /**
     * Handle form submission to the Laravel backend
     */
    const handleSubmit = (e) => {
        if (e) e.preventDefault();
        
        put(route('users.update', user.id), {
            onSuccess: () => {
                onClose();
            },
            preserveScroll: true,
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
                form="editUserForm"
                disabled={processing}
                className="flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-[#2d6a7f] rounded-lg hover:bg-[#255768] transition-all disabled:opacity-50 shadow-md shadow-[#2d6a7f]/20 group"
            >
                {processing ? (
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                    <MdSave size={18} className="group-hover:scale-110 transition-transform" />
                )}
                <span>{processing ? 'Saving Changes...' : 'Update Assignment'}</span>
            </button>
        </div>
    );

    return (
        <Dialog
            show={show}
            onClose={handleClose}
            title="Update Account Assignment"
            description={`Change organization-level settings for ${user?.full_name || 'member'}.`}
            maxWidth="xl"
            footer={modalFooter}
        >
            <form id="editUserForm" onSubmit={handleSubmit} className="p-2 space-y-6">
                {/* Account Status Toggle */}
                <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div>
                        <h4 className="text-sm font-bold text-gray-800">Account Access</h4>
                        <p className="text-xs text-gray-500">Deactivated users cannot log in to the ERP.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2d6a7f]"></div>
                    </label>
                </div>

                {/* Only Role & Branch Assignment available for managers */}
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
