import InputLabel from '@/Components/Shared/UI/InputLabel';
import InputError from '@/Components/Shared/UI/InputError';
import { useMemo } from 'react';

export default function RoleAssignmentForm({ data, setData, errors, roles, branches, lockedRole = null, bypassBranchRequirement = false }) {
    // List of roles that REQUIRE a branch assignment
    const branchRoles = ['branch_manager', 'staff', 'mechanic', 'fleet_manager'];
    
    // Determine if the currently selected role needs a branch
    const isBranchRequired = useMemo(() => {
        if (bypassBranchRequirement) return false;
        return branchRoles.includes(data.role);
    }, [data.role, bypassBranchRequirement]);

    const handleRoleChange = (e) => {
        const newRole = e.target.value;
        setData('role', newRole);
        
        // Clear branch selection if switching to an HQ role
        if (!branchRoles.includes(newRole)) {
            setData('branch_id', '');
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6 border-t border-gray-100 pt-6">
            <div className="space-y-1.5">
                <InputLabel htmlFor="role" value="Assign System Role" />
                <select
                    id="role"
                    value={data.role}
                    onChange={handleRoleChange}
                    className={`w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm py-2.5 ${lockedRole ? 'bg-gray-100 cursor-not-allowed opacity-80' : ''}`}
                    required
                    disabled={!!lockedRole}
                >
                    <option value="">Select a role...</option>
                    {roles.map((role) => (
                        <option key={role.id} value={role.name}>
                            {role.name.replace('_', ' ').toUpperCase()}
                        </option>
                    ))}
                </select>
                <InputError message={errors.role} />
            </div>

            {!bypassBranchRequirement && (
                <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                    <InputLabel htmlFor="branch_id" value="Assigned Branch" />
                    {isBranchRequired && (
                        <span className="text-[10px] text-[#2d6a7f] font-bold uppercase">Required</span>
                    )}
                </div>
                <select
                    id="branch_id"
                    value={data.branch_id}
                    onChange={(e) => setData('branch_id', e.target.value)}
                    disabled={!isBranchRequired && data.role !== ''}
                    className={`w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm py-2.5 ${
                        !isBranchRequired && data.role !== '' ? 'bg-gray-50 opacity-60 cursor-not-allowed' : ''
                    }`}
                >
                    <option value="">
                        {!isBranchRequired && data.role !== '' 
                            ? "Global / Headquarters (HQ)" 
                            : "Select a branch..."}
                    </option>
                    {branches.map((branch) => (
                        <option key={branch.id} value={branch.id}>
                            {branch.official_name}
                        </option>
                    ))}
                </select>
                <p className="text-[10px] text-gray-400 font-medium italic">
                    {isBranchRequired 
                        ? "This role acts at a specific branch level." 
                        : "HQ roles handle company-wide operations."}
                </p>
                <InputError message={errors.branch_id} />
                </div>
            )}
        </div>
    );
}
