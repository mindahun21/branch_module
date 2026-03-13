import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, usePage, router } from "@inertiajs/react";
import DataTable from "@/Components/DataDisplay/DataTable";
import TextInput from "@/Components/Shared/UI/TextInput";
import CreateBranchRequestModal from "@/Components/Features/BranchRequests/CreateBranchRequestModal";
import { useMemo, useState, useEffect, useCallback } from "react";
import {
    MdBusiness,
    MdSearch,
    MdLocationOn,
    MdPeople,
    MdArrowForward,
} from "react-icons/md";

export default function Index({
    branches,
    filters,
}) {
    const { auth } = usePage().props;

    const [search, setSearch] = useState(filters?.search || "");

    const urlParams = new URLSearchParams(window.location.search);
    const initialPage = parseInt(urlParams.get("page")) || 1;

    const [pagination, setPagination] = useState({
        pageIndex: initialPage - 1,
        pageSize: parseInt(filters?.per_page) || 10,
    });

    const updateInertia = useCallback(
        (newSearch, newPage, newPerPage) => {
            router.get(
                route("branches.index"), // Assuming 'branches.index' is the named route
                {
                    search: newSearch,
                    page: newPage,
                    per_page: newPerPage,
                },
                { preserveState: true, preserveScroll: true, replace: true },
            );
        },
        [],
    );

    // Handle search debouncing
    useEffect(() => {
        const timer = setTimeout(() => {
            if (search !== (filters?.search || "")) {
                updateInertia(search, 1, pagination.pageSize);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [
        search,
        filters?.search,
        pagination.pageSize,
        updateInertia,
    ]);

    // Handle pagination change from React Table
    const handlePaginationChange = (updater) => {
        const newPagination =
            typeof updater === "function" ? updater(pagination) : updater;
        setPagination(newPagination);
        updateInertia(
            search,
            newPagination.pageIndex + 1,
            newPagination.pageSize,
        );
    };

    const branchData = branches?.data || [];
    const pageCount = branches?.last_page || 1;

    const columnsBranches = useMemo(
        () => [
            {
                header: "Branch Info",
                accessorKey: "official_name",
                cell: (info) => (
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-indigo-50 text-indigo-700 rounded-lg flex items-center justify-center font-bold border border-indigo-100 transition-all">
                            <MdBusiness size={20} />
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 leading-tight">
                                {info.getValue()}
                            </p>
                            <p className="text-[11px] text-gray-400 font-mono mt-0.5 uppercase tracking-wider">
                                {info.row.original.branch_code}
                            </p>
                        </div>
                    </div>
                ),
            },
            {
                header: "Location",
                accessorKey: "city",
                cell: (info) => (
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <MdLocationOn size={16} className="text-[#2d6a7f]/60" />
                        <span>
                            {info.getValue()}, {info.row.original.sub_city}
                        </span>
                    </div>
                ),
            },
            {
                header: "Staffing",
                accessorKey: "users_count",
                cell: (info) => (
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <MdPeople size={16} className="text-gray-400" />
                        <span className="font-semibold">{info.getValue()}</span>
                    </div>
                ),
            },
            {
                header: "Status",
                accessorKey: "is_active",
                cell: (info) => {
                    const isActive = info.getValue();
                    return (
                        <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border shadow-sm ${isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200/50" : "bg-amber-50 text-amber-700 border-amber-200/50"}`}
                        >
                            {isActive ? "Operational" : "Pending Setup"}
                        </span>
                    );
                },
            },
            {
                header: "",
                id: "actions",
                cell: (info) => (
                    <div className="flex justify-end">
                        <button className="flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-[#2d6a7f]/5 text-[#2d6a7f] font-bold text-sm transition-all group">
                            <span>Manage</span>
                            <MdArrowForward className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                ),
            },
        ],
        [],
    );

    return (
        <AuthenticatedLayout>
            <Head title="Branch Management" />

            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 mt-8">
                <div className="max-w-2xl">
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                        Branch Network
                    </h1>
                    <p className="text-gray-500 text-base mt-2 leading-relaxed">
                        Oversee operational branches across the platform.
                    </p>
                </div>
            </div>

            <div className="mb-8">
                <div className="relative group max-w-md">
                    <TextInput
                        name="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search branch names, codes..."
                        className="w-full pl-11 py-3 text-sm border-gray-200 focus:border-[#2d6a7f] focus:ring-4 focus:ring-[#2d6a7f]/10 rounded-xl bg-white shadow-sm transition-all"
                    />
                    <MdSearch
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#2d6a7f] transition-colors"
                        size={20}
                    />
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-2">
                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    <DataTable
                        data={branchData}
                        columns={columnsBranches}
                        noCardTitle={true}
                        manualPagination={true}
                        pageCount={pageCount}
                        pagination={pagination}
                        onPaginationChange={handlePaginationChange}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
