import { Link } from "@inertiajs/react";
import { usePage } from "@inertiajs/react";
import {
    MdDashboard,
    MdPeople,
    MdChevronLeft,
    MdChevronRight,
    MdMenu,
    MdPerson,
    MdBusiness,
    MdPendingActions,
    MdOutlineReceiptLong,
    MdNotifications,
} from "react-icons/md";
import ApplicationLogo from "@/Components/Shared/UI/ApplicationLogo";

export default function Sidebar({ expanded, setExpanded }) {
    const { auth } = usePage().props;
    const can = auth.can ?? {};

    const allNavItems = [
        {
            label: "Dashboard",
            icon: <MdDashboard size={24} />,
            href: route("dashboard"),
            active: route().current("dashboard"),
            show: can.viewDashboard,
        },
        {
            label: "Branches",
            icon: <MdBusiness size={24} />,
            href: route("branches.index"),
            active: route().current("branches.*"),
            show: can.viewBranches,
        },
        {
            label: "Branch Requests",
            icon: <MdPendingActions size={24} />,
            href: route("branch-requests.index"),
            active: route().current("branch-requests.*"),
            show: can.viewBranchRequests,
        },
        {
            label: "Agreements",
            icon: <MdOutlineReceiptLong size={24} />,
            href: route("agreements.index"),
            active: route().current("agreements.*"),
            show: can.viewAgreements,
        },
        {
            label: "Notifications",
            icon: <MdNotifications size={24} />,
            href: route("notifications.index"),
            active: route().current("notifications.*"),
            show: true, // Everyone has a notification box
        },
        {
            label: "Users",
            icon: <MdPeople size={24} />,
            href: route("users.index"),
            active: route().current("users.index"),
            show: can.viewUsers,
        },
        {
            label: "Profile",
            icon: <MdPerson size={24} />,
            href: route("profile.edit"),
            active: route().current("profile.edit"),
            show: true, // Every user can manage their own profile
        },
    ];

    // Only show nav items this user has access to
    const navItems = allNavItems.filter((item) => item.show);

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-300 bg-[#2b3035] text-gray-300 ${
                expanded ? "w-64" : "w-20"
            }`}
        >
            {/* Sidebar Header */}
            <div
                className={`flex items-center h-16 px-4 border-b border-gray-700 ${expanded ? "justify-between" : "justify-center"}`}
            >
                {expanded ? (
                    <Link href="/" className="flex items-center gap-2">
                        <ApplicationLogo className="h-8 w-auto rounded" />
                        <span className="font-bold text-white tracking-tight">
                            Elisoft ERP
                        </span>
                    </Link>
                ) : (
                    <Link href="/">
                        <ApplicationLogo className="h-10 w-auto rounded" />
                    </Link>
                )}

                {expanded && (
                    <button
                        onClick={() => setExpanded(false)}
                        className="p-1 rounded-md hover:bg-gray-700 transition-colors"
                    >
                        <MdChevronLeft size={24} />
                    </button>
                )}
            </div>

            {/* Sidebar Toggle for Mini Mode */}
            {!expanded && (
                <div className="flex justify-center py-4">
                    <button
                        onClick={() => setExpanded(true)}
                        className="p-2 rounded-md hover:bg-gray-700 transition-colors"
                    >
                        <MdMenu size={24} />
                    </button>
                </div>
            )}

            {/* Navigation Items */}
            <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto overflow-x-hidden custom-scrollbar">
                {navItems.map((item, index) => (
                    <Link
                        key={index}
                        href={item.href}
                        className={`flex items-center px-3 py-3 rounded-lg transition-all duration-200 group ${
                            item.active
                                ? "bg-[#2d6a7f] text-white shadow-lg shadow-black/20"
                                : "hover:bg-gray-700 hover:text-white"
                        }`}
                    >
                        <div
                            className={`flex shrink-0 items-center justify-center transition-all ${expanded ? "mr-3" : "mx-auto"}`}
                        >
                            {item.icon}
                        </div>

                        <span
                            className={`whitespace-nowrap font-medium transition-all duration-300 ${
                                expanded ? "opacity-100" : "opacity-0 w-0"
                            }`}
                        >
                            {item.label}
                        </span>

                        {/* Tooltip for mini mode */}
                        {!expanded && (
                            <div className="absolute left-full rounded-md px-2 py-1 ml-6 bg-gray-900 text-white text-sm invisible opacity-20 -translate-x-3 transition-all group-hover:visible group-hover:opacity-100 group-hover:translate-x-0 z-50">
                                {item.label}
                            </div>
                        )}
                    </Link>
                ))}
            </nav>

            {/* Footer / User Preview or Minimize Trigger */}
            <div className="p-4 border-t border-gray-700">
                {expanded ? (
                    <button
                        onClick={() => setExpanded(false)}
                        className="flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        <MdChevronLeft size={20} className="mr-2" />
                        <span>Collapse Menu</span>
                    </button>
                ) : (
                    <button
                        onClick={() => setExpanded(true)}
                        className="flex justify-center w-full p-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        <MdChevronRight size={20} />
                    </button>
                )}
            </div>
        </aside>
    );
}
