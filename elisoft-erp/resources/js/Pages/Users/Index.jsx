import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, usePage } from "@inertiajs/react";
import DataTable from "@/Components/DataDisplay/DataTable";
import Dropdown from "@/Components/Overlays/Dropdown";
import TextInput from "@/Components/Shared/UI/TextInput";
import InputLabel from "@/Components/Shared/UI/InputLabel";
import CreateUserModal from "@/Components/Features/Users/CreateUserModal";
import EditUserModal from "@/Components/Features/Users/EditUserModal";
import DeleteConfirmationModal from "@/Components/Overlays/DeleteConfirmationModal";
import ConfirmationModal from "@/Components/Overlays/ConfirmationModal";
import { useMemo, useState, useEffect } from "react";
import {
    MdAdd,
    MdMoreVert,
    MdEmail,
    MdBusiness,
    MdSearch,
    MdRefresh,
    MdEdit,
    MdDelete,
    MdHistory,
    MdSettingsBackupRestore,
} from "react-icons/md";

export default function Index({
    users,
    filters,
    branches,
    roles,
    isBranchManager,
}) {
    const { auth } = usePage().props;
    const can = auth.can ?? {};
    console.log(users);

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showRestoreModal, setShowRestoreModal] = useState(false);
    const [showResendModal, setShowResendModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [deletingUser, setDeletingUser] = useState(null);
    const [restoringUser, setRestoringUser] = useState(null);
    const [resendingUser, setResendingUser] = useState(null);
    const [processingDelete, setProcessingDelete] = useState(false);
    const [processingRestore, setProcessingRestore] = useState(false);
    const [processingResend, setProcessingResend] = useState(false);
    const [pagination, setPagination] = useState({
        pageIndex: users.current_page - 1,
        pageSize: users.per_page,
    });

    const [values, setValues] = useState({
        search: filters.search || "",
        branch_id: filters.branch_id || "",
        role: filters.role || "",
        is_active: filters.is_active || "",
        archived: filters.archived || false,
    });

    const applyFilters = (newValues = values) => {
        router.get(
            route("users.index"),
            {
                page: 1, // Reset to first page on filter change
                per_page: pagination.pageSize,
                ...newValues,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const handleFilterChange = (e) => {
        const { name, value, type, checked } = e.target;
        const val = type === "checkbox" ? checked : value;
        const newValues = { ...values, [name]: val };
        setValues(newValues);

        // Auto-apply for selects and checkboxes, but wait for search
        if (name !== "search") {
            applyFilters(newValues);
        }
    };

    const handleReset = () => {
        const resetValues = {
            search: "",
            branch_id: "",
            role: "",
            is_active: "",
            archived: false,
        };
        setValues(resetValues);
        applyFilters(resetValues);
    };

    const handleRestoreConfirm = () => {
        if (!restoringUser) return;

        setProcessingRestore(true);
        router.post(
            route("users.restore", restoringUser.id),
            {},
            {
                onSuccess: () => {
                    setShowRestoreModal(false);
                    setRestoringUser(null);
                },
                onFinish: () => setProcessingRestore(false),
                preserveScroll: true,
            },
        );
    };

    const handleResendConfirm = () => {
        if (!resendingUser) return;

        setProcessingResend(true);
        router.post(
            route("users.resend-welcome", resendingUser.id),
            {},
            {
                onSuccess: () => {
                    setShowResendModal(false);
                    setResendingUser(null);
                },
                onFinish: () => setProcessingResend(false),
                preserveScroll: true,
            },
        );
    };

    // Handle pagination change from TanStack table
    const handlePaginationChange = (updater) => {
        const nextState =
            typeof updater === "function" ? updater(pagination) : updater;
        setPagination(nextState);

        // Map pageIndex (0-based) to page (1-based) for Laravel
        router.get(
            route("users.index"),
            {
                page: nextState.pageIndex + 1,
                per_page: nextState.pageSize,
                ...values,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const columns = useMemo(
        () => [
            {
                header: "User Details",
                accessorKey: "full_name",
                cell: (info) => (
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-[#f4f7fa] text-[#2d6a7f] rounded-full flex items-center justify-center font-bold border border-gray-100 shadow-sm">
                            {(info.getValue() || "U").charAt(0)}
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 leading-tight">
                                {info.getValue()}
                                {info.row.original.deleted_at && (
                                    <span className="ml-2 text-[9px] uppercase bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded border border-gray-200">
                                        Archived
                                    </span>
                                )}
                            </p>
                            <div className="flex items-center gap-1 text-[11px] text-gray-400 mt-0.5">
                                <MdEmail size={12} />
                                {info.row.original.email}
                            </div>
                        </div>
                    </div>
                ),
            },
            {
                header: "Role & Branch",
                id: "role_branch",
                cell: (info) => (
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1">
                            {info.row.original.roles?.map((role) => (
                                <span
                                    key={role.id}
                                    className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#2d6a7f] rounded border border-blue-100/50"
                                >
                                    {role.name.replace("_", " ")}
                                </span>
                            ))}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-gray-500">
                            <MdBusiness size={12} className="text-gray-400" />
                            {info.row.original.branch?.official_name || "HQ"}
                        </div>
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
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                isActive
                                    ? "bg-green-50 text-green-700 border-green-200/50"
                                    : "bg-red-50 text-red-700 border-red-200/50"
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full mr-2 ${isActive ? "bg-green-500" : "bg-red-500"}`}
                            ></span>
                            {isActive ? "Active" : "Inactive"}
                        </span>
                    );
                },
            },
            {
                header: "",
                id: "actions",
                cell: (info) => {
                    const user = info.row.original;
                    return (
                        <div className="flex justify-end">
                            <Dropdown>
                                <Dropdown.Trigger>
                                    <button
                                        type="button"
                                        className="p-2 text-gray-400 hover:text-[#2d6a7f] hover:bg-gray-100 rounded-full transition-all focus:outline-none"
                                    >
                                        <MdMoreVert size={20} />
                                    </button>
                                </Dropdown.Trigger>

                                <Dropdown.Content align="right" width="48">
                                    <div className="px-4 py-2 text-xs text-gray-400 uppercase font-bold border-b border-gray-50">
                                        Actions
                                    </div>

                                    {user.can?.restore && (
                                        <button
                                            onClick={() => {
                                                setRestoringUser(user);
                                                setShowRestoreModal(true);
                                            }}
                                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-[#2d6a7f] hover:bg-blue-50 transition-colors font-bold"
                                        >
                                            <MdSettingsBackupRestore
                                                size={18}
                                            />
                                            Restore User
                                        </button>
                                    )}

                                    {user.can?.update && (
                                        <button
                                            onClick={() => {
                                                setEditingUser(user);
                                                setShowEditModal(true);
                                            }}
                                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                                        >
                                            <MdEdit
                                                size={18}
                                                className="text-[#2d6a7f]"
                                            />
                                            Edit User
                                        </button>
                                    )}

                                    {user.can?.delete && !user.deleted_at && (
                                        <button
                                            onClick={() => {
                                                setDeletingUser(user);
                                                setShowDeleteModal(true);
                                            }}
                                            className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50 font-semibold"
                                        >
                                            <MdDelete size={18} />
                                            Archive User
                                        </button>
                                    )}

                                    {user.can?.resendWelcome &&
                                        !user.last_login_at && (
                                            <button
                                                onClick={() => {
                                                    setResendingUser(user);
                                                    setShowResendModal(true);
                                                }}
                                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-amber-600 hover:bg-amber-50 transition-colors border-t border-gray-50 font-bold"
                                            >
                                                <MdEmail size={18} />
                                                Resend Welcome
                                            </button>
                                        )}

                                    {!user.can?.update &&
                                        !user.can?.delete &&
                                        !user.can?.restore && (
                                            <div className="px-4 py-2 text-xs text-gray-400 italic">
                                                No permissions
                                            </div>
                                        )}
                                </Dropdown.Content>
                            </Dropdown>
                        </div>
                    );
                },
            },
        ],
        [],
    );

    const handleDelete = () => {
        if (!deletingUser) return;

        setProcessingDelete(true);
        router.delete(route("users.destroy", deletingUser.id), {
            onSuccess: () => {
                setShowDeleteModal(false);
                setDeletingUser(null);
            },
            onFinish: () => setProcessingDelete(false),
        });
    };

    const filtersPanel = (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end gap-4">
                <div className="flex-1 min-w-[200px]">
                    <InputLabel value="Search User" className="mb-1" />
                    <div className="relative">
                        <TextInput
                            name="search"
                            value={values.search}
                            onChange={handleFilterChange}
                            placeholder="Name or email..."
                            className="w-full pl-9"
                        />
                        <MdSearch
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            size={18}
                        />
                    </div>
                </div>

                <div className="w-40">
                    <InputLabel value="Account Status" className="mb-1" />
                    <select
                        name="is_active"
                        value={values.is_active}
                        onChange={handleFilterChange}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm"
                    >
                        <option value="">All Status</option>
                        <option value="1">Active Only</option>
                        <option value="0">Inactive Only</option>
                    </select>
                </div>

                <div className="w-44">
                    <InputLabel value="Filter by Role" className="mb-1" />
                    <select
                        name="role"
                        value={values.role}
                        onChange={handleFilterChange}
                        className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm"
                    >
                        <option value="">All Roles</option>
                        {roles.map((role) => (
                            <option key={role.id} value={role.name}>
                                {role.name.replace("_", " ")}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Hide branch filter for branch managers — they are auto-scoped */}
                {!isBranchManager && (
                    <div className="w-44">
                        <InputLabel value="Filter by Branch" className="mb-1" />
                        <select
                            name="branch_id"
                            value={values.branch_id}
                            onChange={handleFilterChange}
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-[#2d6a7f] focus:ring-[#2d6a7f] text-sm"
                        >
                            <option value="">All Branches</option>
                            {branches.map((branch) => (
                                <option key={branch.id} value={branch.id}>
                                    {branch.official_name}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
                <div className="flex items-center gap-6">
                    <label className="flex items-center gap-2 cursor-pointer group">
                        <input
                            type="checkbox"
                            name="archived"
                            checked={values.archived}
                            onChange={handleFilterChange}
                            className="w-4 h-4 text-[#2d6a7f] rounded border-gray-300 focus:ring-[#2d6a7f]"
                        />
                        <span className="flex items-center gap-1.5 text-sm font-medium text-gray-600 group-hover:text-gray-900 transition-colors">
                            <MdHistory
                                className="text-gray-400 group-hover:text-[#2d6a7f]"
                                size={18}
                            />
                            Show Archived Users
                        </span>
                    </label>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 bg-gray-50 text-gray-600 px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-all border border-gray-200"
                    >
                        <MdRefresh size={18} />
                        Reset Filters
                    </button>
                    <button
                        onClick={() => applyFilters()}
                        className="flex items-center gap-2 bg-[#2d6a7f] text-white px-6 py-2 rounded-md font-bold hover:bg-[#255768] transition-all shadow-sm"
                    >
                        <MdSearch size={18} />
                        Apply Search
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <AuthenticatedLayout>
            <Head title="User Management" />

            <DataTable
                title="Employee Directory"
                description="Manage staff accounts, branches, and system permissions"
                data={users.data}
                columns={columns}
                manualPagination={true}
                pageCount={users.last_page}
                pagination={pagination}
                onPaginationChange={handlePaginationChange}
                filtersContent={filtersPanel}
                actions={
                    can.createUser ? (
                        <button
                            onClick={() => setShowCreateModal(true)}
                            className="flex items-center gap-2 bg-[#2d6a7f] hover:bg-[#255768] text-white px-4 py-2.5 rounded-lg font-bold transition-all shadow-md shadow-[#2d6a7f]/20 group"
                        >
                            <MdAdd
                                size={20}
                                className="group-hover:scale-110 transition-transform"
                            />
                            <span>Add New User</span>
                        </button>
                    ) : null
                }
            />

            {can.createUser && (
                <CreateUserModal
                    show={showCreateModal}
                    onClose={() => setShowCreateModal(false)}
                    roles={roles}
                    branches={branches}
                />
            )}

            <EditUserModal
                show={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingUser(null);
                }}
                user={editingUser}
                roles={roles}
                branches={branches}
            />

            <DeleteConfirmationModal
                show={showDeleteModal}
                onClose={() => {
                    setShowDeleteModal(false);
                    setDeletingUser(null);
                }}
                onConfirm={handleDelete}
                itemLabel={deletingUser?.full_name}
                title="Archive Account"
                description="This will disable system access for:"
                processing={processingDelete}
            />

            <ConfirmationModal
                show={showRestoreModal}
                onClose={() => {
                    setShowRestoreModal(false);
                    setRestoringUser(null);
                }}
                onConfirm={handleRestoreConfirm}
                itemLabel={restoringUser?.full_name}
                title="Restore Account"
                description="Restore profile and reactivate access for:"
                confirmText="Restore Now"
                icon={MdSettingsBackupRestore}
                processing={processingRestore}
            />

            <ConfirmationModal
                show={showResendModal}
                onClose={() => {
                    setShowResendModal(false);
                    setResendingUser(null);
                }}
                onConfirm={handleResendConfirm}
                itemLabel={resendingUser?.full_name}
                title="Resend Welcome Email"
                description="This will send a new invitation link to:"
                confirmText="Resend Email"
                confirmColor="bg-amber-600"
                icon={MdEmail}
                iconColor="text-amber-600"
                iconBg="bg-amber-50"
                processing={processingResend}
            />
        </AuthenticatedLayout>
    );
}
