import { useForm, usePage } from "@inertiajs/react";
import Dialog from "@/Components/Overlays/Dialog";
import TextInput from "@/Components/Shared/UI/TextInput";
import InputLabel from "@/Components/Shared/UI/InputLabel";
import InputError from "@/Components/Shared/UI/InputError";
import { MdCheck, MdClose, MdPersonAdd, MdBusiness } from "react-icons/md";
import { useState } from "react";
import CreateUserModal from "@/Components/Features/Users/CreateUserModal";

export default function ReviewBranchRequestModal({ show, onClose, request }) {
    const { unassignedManagers, roles, allBranches, auth } = usePage().props;
    const [isApproving, setIsApproving] = useState(false);
    const [showCreateManagerModal, setShowCreateManagerModal] = useState(false);

    const { data, setData, patch, processing, errors } = useForm({
        status: "",
        official_name: request?.proposed_name || "",
        manager_id: "",
        branch_code: "", // Can be auto-generated later in backend or here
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
        patch(route("branch-requests.update-status", request.id), {
            data: { ...data, status },
            onSuccess: () => onClose(),
        });
    };

    const footer = (
        <div className="flex justify-between w-full">
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
                Close
            </button>

            {!isApproving &&
                request.status === "pending" &&
                auth?.can?.approveBranchRequest && (
                    <div className="flex gap-2">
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
                    </div>
                )}

            {!isApproving &&
                request.status === "pending" &&
                !auth?.can?.approveBranchRequest && (
                    <p className="text-sm text-emerald-700 bg-emerald-50 px-4 py-2 rounded-lg font-medium border border-emerald-100">
                        Awaiting Management Approval
                    </p>
                )}

            {isApproving && (
                <div className="flex gap-2">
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
            )}
        </div>
    );

    return (
        <>
            <Dialog
                show={show}
                onClose={onClose}
                title={
                    isApproving
                        ? "Branch Registry Selection"
                        : "Proposal Details"
                }
                description={
                    isApproving
                        ? "Finalize the details and assign leadership."
                        : "Review the business case for this expansion."
                }
                maxWidth="xl"
                footer={footer}
            >
                {!isApproving ? (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                                    Proposed Name
                                </p>
                                <p className="font-semibold text-gray-800">
                                    {request.proposed_name}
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
                                    }).format(request.proposed_budget)}
                                </p>
                            </div>
                        </div>

                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">
                                Proposed Location
                            </p>
                            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                                {request.geographic_location}
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider mb-1">
                                Strategic Justification
                            </p>
                            <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100 whitespace-pre-wrap">
                                {request.justification}
                            </p>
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
                                {unassignedManagers.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.full_name} ({m.email})
                                    </option>
                                ))}
                            </select>
                            {unassignedManagers.length === 0 && (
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

                        <p className="text-[11px] text-gray-400 italic">
                            * Approving this will instantly create the Branch
                            record and alert the assigned manager.
                        </p>
                    </div>
                )}
            </Dialog>

            {/* Nested Modal for creating a new manager without leaving the approval state */}
            <CreateUserModal
                show={showCreateManagerModal}
                onClose={() => setShowCreateManagerModal(false)}
                roles={roles}
                branches={allBranches}
            />
        </>
    );
}
