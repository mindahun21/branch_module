import Dropdown from "@/Components/Overlays/Dropdown";
import { usePage } from "@inertiajs/react";
import { MdSearch, MdPerson } from "react-icons/md";
import NotificationBell from "@/Components/Layout/NotificationBell";

export default function Topbar() {
    const user = usePage().props.auth.user;

    return (
        <header className="h-16 bg-white border-b border-gray-200 sticky top-0 z-40 flex items-center justify-between px-6">
            {/* Search Area */}
            <div className="flex-1 max-w-md">
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#2d6a7f] transition-colors">
                        <MdSearch size={22} />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg leading-5 bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-[#2d6a7f] focus:border-[#2d6a7f] sm:text-sm transition-all"
                        placeholder="Search assets, users, or records..."
                    />
                </div>
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-4">
                {/* Live Notification Bell */}
                <NotificationBell />


                <div className="h-8 w-px bg-gray-200 mx-1"></div>

                <div className="relative">
                    <Dropdown>
                        <Dropdown.Trigger>
                            <button className="flex items-center gap-3 p-1 rounded-lg hover:bg-gray-100 transition-colors focus:outline-none">
                                <div className="h-9 w-9 bg-[#2d6a7f] rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm ring-2 ring-white ring-offset-1">
                                    {user.full_name
                                        ? user.full_name.charAt(0)
                                        : "U"}
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-sm font-semibold text-gray-700 leading-tight">
                                        {user.full_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {user.isGlobal
                                            ? "Global Management"
                                            : "Branch Staff"}
                                    </p>
                                </div>
                                <svg
                                    className="ms-2 h-4 w-4 text-gray-400"
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            </button>
                        </Dropdown.Trigger>

                        <Dropdown.Content>
                            <Dropdown.Link href={route("profile.edit")}>
                                <div className="flex items-center gap-2">
                                    <MdPerson size={18} />
                                    <span>Profile Settings</span>
                                </div>
                            </Dropdown.Link>
                            <Dropdown.Link
                                href={route("logout")}
                                method="post"
                                as="button"
                            >
                                Log Out
                            </Dropdown.Link>
                        </Dropdown.Content>
                    </Dropdown>
                </div>
            </div>
        </header>
    );
}
