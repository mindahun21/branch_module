import { useForm, usePage, Head, Link } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import TextInput from "@/Components/Shared/UI/TextInput";
import InputLabel from "@/Components/Shared/UI/InputLabel";
import InputError from "@/Components/Shared/UI/InputError";
import { MdCheck, MdClose, MdPersonAdd, MdBusiness, MdArrowBack } from "react-icons/md";
import { useState } from "react";
import CreateUserModal from "@/Components/Features/Users/CreateUserModal";

export default function Show({ branchRequest, unassignedManagers, roles, allBranches }) {
    const { auth } = usePage().props;
    const [isApproving, setIsApproving] = useState(false);
    const [showCreateManagerModal, setShowCreateManagerModal] = useState(false);
    // Use local state so we can dynamically append a newly created manager without reloading the page
    const [localUnassignedManagers, setLocalUnassignedManagers] = useState(unassignedManagers);

    const { data, setData, patch, processing, errors } = useForm({
        status: "",
        official_name: branchRequest?.proposed_name || "",
        proposed_budget: branchRequest?.proposed_budget || "",
        manager_id: "",
    });

    const handleAction = (status) => {
        if (status === "approved") {
            setIsApproving(true);
            setData("status", "approved");
        } else {
            submit("rejected");
        }
    };

    const submit = (status = "approved") => {
        patch(route("branch-requests.update-status", branchRequest.id), {
            data: { ...data, status },
            onSuccess: () => setIsApproving(false),
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Review Proposal" />

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                    <Link
                        href={route("branch-requests.index")}
                        className="flex items-center gap-1 text-sm font-bold text-[#2d6a7f] hover:underline mb-2"
                    >
                        <MdArrowBack />
                        Back to Requests
                    </Link>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        {isApproving ? "Branch Registry Selection" : "Proposal Details"}
                    </h1>
                    <p className="text-gray-500 text-base mt-2 leading-relaxed">
                        {isApproving
                            ? "Finalize the details and assign leadership."
                            : "Review the business case for this expansion."}
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-6 max-w-3xl">
                {!isApproving ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                                    Proposed Name
                                </p>
                                <p className="font-semibold text-gray-800">
                                    {branchRequest.proposed_name}
                                </p>
                            </div>
                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                                    Budget Limit
                                </p>
                                <p className="font-semibold text-emerald-700">
                                    {new Intl.NumberFormat("en-ET", {
                                        style: "currency",
                                        currency: "ETB",
                                    }).format(branchRequest.proposed_budget)}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">
                                Proposed Location
                            </p>
                            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                {branchRequest.geographic_location}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">
                                Strategic Justification
                            </p>
                            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap">
                                {branchRequest.justification}
                            </p>
                        </div>

                        <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
                            {branchRequest.status === "pending" && auth?.can?.approveBranchRequest ? (
                                <>
                                    <button
                                        onClick={() => handleAction("rejected")}
                                        className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg font-bold hover:bg-red-100"
                                    >
                                        <MdClose size={18} />
                                        Reject Proposal
                                    </button>
                                    <button
                                        onClick={() => handleAction("approved")}
                                        className="flex items-center gap-2 px-4 py-2 bg-[#2d6a7f] text-white rounded-lg font-bold hover:bg-[#255768] shadow-md"
                                    >
                                        <MdCheck size={18} />
                                        Approve & Launch
                                    </button>
                                </>
                            ) : (
                                branchRequest.status === "pending" && !auth?.can?.approveBranchRequest && (
                                    <p className="text-sm text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg font-medium border border-emerald-100">
                                        Awaiting Management Approval
                                    </p>
                                )
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
                        <div>
                            <InputLabel
                                htmlFor="official_name"
                                value="Official Branch Name"
                            />
                            <TextInput
                                id="official_name"
                                value={data.official_name}
                                onChange={(e) =>
                                    setData("official_name", e.target.value)
                                }
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError
                                message={errors.official_name}
                                className="mt-2"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="proposed_budget"
                                value="Approved Budget Limit (ETB)"
                            />
                            <TextInput
                                id="proposed_budget"
                                type="number"
                                min="0"
                                value={data.proposed_budget}
                                onChange={(e) =>
                                    setData("proposed_budget", e.target.value)
                                }
                                className="mt-1 block w-full"
                            />
                            <InputError
                                message={errors.proposed_budget}
                                className="mt-2"
                            />
                        </div>

                        <div className="relative">
                            <div className="flex items-center justify-between mb-1">
                                <InputLabel value="Assign Branch Manager" />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowCreateManagerModal(true)
                                    }
                                    className="text-[10px] font-bold text-[#2d6a7f] hover:underline flex items-center gap-1"
                                >
                                    <MdPersonAdd />
                                    Create New Manager
                                </button>
                            </div>
                            <select
                                value={data.manager_id}
                                onChange={(e) =>
                                    setData("manager_id", e.target.value)
                                }
                                className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm"
                                required
                            >
                                <option value="">
                                    Select an available manager...
                                </option>
                                {localUnassignedManagers.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.full_name} ({m.email})
                                    </option>
                                ))}
                            </select>
                            {localUnassignedManagers.length === 0 && (
                                <p className="mt-1 text-[11px] text-amber-600 font-medium">
                                    No available managers found. Please create
                                    one.
                                </p>
                            )}
                            <InputError
                                message={errors.manager_id}
                                className="mt-2"
                            />
                        </div>

                        <p className="text-[11px] text-gray-400 italic mb-4">
                            * Approving this will instantly create the Branch
                            record and alert the assigned manager.
                        </p>

                        <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
                            <button
                                onClick={() => setIsApproving(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700"
                            >
                                Back
                            </button>
                            <button
                                onClick={() => submit("approved")}
                                disabled={processing}
                                className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-700 shadow-md"
                            >
                                <MdBusiness size={18} />
                                {processing ? "Processing..." : "Finish & Open Branch"}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <CreateUserModal
                show={showCreateManagerModal}
                onClose={() => setShowCreateManagerModal(false)}
                roles={roles}
                branches={allBranches}
                lockedRole="branch_manager"
                bypassBranchRequirement={true}
                quickCreate={true}
                onSuccess={(newUser) => {
                    setLocalUnassignedManagers([...localUnassignedManagers, newUser]);
                    setData("manager_id", newUser.id);
                }}
            />
        </AuthenticatedLayout>
    );
}
