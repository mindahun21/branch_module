import { useForm } from "@inertiajs/react";
import Dialog from "@/Components/Overlays/Dialog";
import TextInput from "@/Components/Shared/UI/TextInput";
import InputLabel from "@/Components/Shared/UI/InputLabel";
import InputError from "@/Components/Shared/UI/InputError";
import { MdSend } from "react-icons/md";

export default function CreateBranchRequestModal({ show, onClose }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        proposed_name: "",
        geographic_location: "",
        proposed_budget: "",
        justification: "",
    });

    const submit = (e) => {
        e.preventDefault();
        post(route("branch-requests.store"), {
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    const footer = (
        <div className="flex justify-end gap-3">
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
                Cancel
            </button>
            <button
                type="submit"
                form="createRequestForm"
                disabled={processing}
                className="flex items-center gap-2 px-6 py-2 bg-[#2d6a7f] text-white rounded-lg font-bold hover:bg-[#255768] disabled:opacity-50 shadow-md"
            >
                <MdSend size={18} />
                {processing ? "Submitting..." : "Submit Proposal"}
            </button>
        </div>
    );

    return (
        <Dialog
            show={show}
            onClose={onClose}
            title="Propose New Branch"
            description="Submit a formal expansion request for HQ review."
            maxWidth="xl"
            footer={footer}
        >
            <form
                id="createRequestForm"
                onSubmit={submit}
                className="space-y-4"
            >
                <div>
                    <InputLabel
                        htmlFor="proposed_name"
                        value="Proposed Branch Name"
                    />
                    <TextInput
                        id="proposed_name"
                        value={data.proposed_name}
                        onChange={(e) =>
                            setData("proposed_name", e.target.value)
                        }
                        className="mt-1 block w-full"
                        placeholder="e.g. Bole Sub-City Branch"
                        required
                    />
                    <InputError
                        message={errors.proposed_name}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="geographic_location"
                        value="Geographic Location"
                    />
                    <TextInput
                        id="geographic_location"
                        value={data.geographic_location}
                        onChange={(e) =>
                            setData("geographic_location", e.target.value)
                        }
                        className="mt-1 block w-full"
                        placeholder="e.g. Addis Ababa, Bole, Woreda 03"
                        required
                    />
                    <InputError
                        message={errors.geographic_location}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="proposed_budget"
                        value="Proposed Overall Budget (ETB)"
                    />
                    <TextInput
                        id="proposed_budget"
                        type="number"
                        value={data.proposed_budget}
                        onChange={(e) =>
                            setData("proposed_budget", e.target.value)
                        }
                        className="mt-1 block w-full"
                        placeholder="e.g. 45000"
                        required
                    />
                    <InputError
                        message={errors.proposed_budget}
                        className="mt-2"
                    />
                </div>

                <div>
                    <InputLabel
                        htmlFor="justification"
                        value="Business Justification"
                    />
                    <textarea
                        id="justification"
                        className="mt-1 block w-full border-gray-300 focus:border-[#2d6a7f] focus:ring-[#2d6a7f] rounded-md shadow-sm text-sm"
                        rows="4"
                        value={data.justification}
                        onChange={(e) =>
                            setData("justification", e.target.value)
                        }
                        placeholder="Describe the market need, expected ROI, etc."
                        required
                    ></textarea>
                    <InputError
                        message={errors.justification}
                        className="mt-2"
                    />
                </div>
            </form>
        </Dialog>
    );
}
