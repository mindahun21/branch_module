import { useState, useEffect, useRef } from "react";
import { usePage } from "@inertiajs/react";
import {
    MdNotificationsNone,
    MdNotifications,
    MdDoneAll,
    MdCircle,
} from "react-icons/md";
import axios from "axios";

export default function NotificationBell() {
    const { notifications: shared } = usePage().props;

    const linkifyHtml = (html) => {
        if (!html) return "";
        return html.replace(
            /(^|[^"'])(https?:\/\/[^\s<]+)/g,
            '$1<a href="$2" target="_blank" rel="noopener noreferrer" class="text-[#2d6a7f] hover:underline font-bold" onClick="event.stopPropagation()">$2</a>'
        );
    };

    const [open, setOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(shared?.unreadCount ?? 0);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const panelRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Reflect server-side count updates on page navigation
    useEffect(() => {
        setUnreadCount(shared?.unreadCount ?? 0);
    }, [shared?.unreadCount]);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const res = await axios.get(route("notifications.index"));
            setNotifications(res.data.notifications);
            setUnreadCount(res.data.unreadCount);
        } catch (e) {
            // silently fail
        } finally {
            setLoading(false);
        }
    };

    const handleOpen = () => {
        const next = !open;
        setOpen(next);
        if (next) fetchNotifications();
    };

    const markAsRead = async (id) => {
        await axios.post(route("notifications.read", id));
        setNotifications((prev) =>
            prev.map((n) =>
                n.id === id ? { ...n, read_at: new Date().toISOString() } : n
            )
        );
        setUnreadCount((c) => Math.max(0, c - 1));
    };

    const markAllAsRead = async () => {
        await axios.post(route("notifications.read-all"));
        setNotifications((prev) => prev.map((n) => ({ ...n, read_at: new Date().toISOString() })));
        setUnreadCount(0);
    };

    const typeColors = {
        user_welcome: "bg-blue-100 text-blue-700",
        bolo_expiry: "bg-red-100 text-red-700",
        rent_expiry: "bg-orange-100 text-orange-700",
        utility_overdue: "bg-yellow-100 text-yellow-700",
        vehicle_service: "bg-purple-100 text-purple-700",
    };

    const getTypeLabel = (type) => type?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ?? "Alert";

    return (
        <div className="relative" ref={panelRef}>
            {/* Bell Button */}
            <button
                onClick={handleOpen}
                className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors focus:outline-none"
                aria-label="Notifications"
            >
                {unreadCount > 0 ? (
                    <MdNotifications size={24} className="text-[#2d6a7f]" />
                ) : (
                    <MdNotificationsNone size={24} />
                )}

                {/* Badge — only visible when there are unread messages */}
                {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full ring-2 ring-white leading-none">
                        {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown Panel */}
            {open && (
                <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <div>
                            <p className="font-bold text-gray-800 text-sm">Notifications</p>
                            {unreadCount > 0 && (
                                <p className="text-xs text-gray-400">{unreadCount} unread</p>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="flex items-center gap-1 text-xs text-[#2d6a7f] hover:text-[#1a4f5f] font-semibold transition-colors"
                            >
                                <MdDoneAll size={16} />
                                Mark all read
                            </button>
                        )}
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                        {loading ? (
                            <div className="flex items-center justify-center py-10 text-gray-400 text-sm">
                                Loading...
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                                <MdNotificationsNone size={40} className="mb-2 opacity-40" />
                                <p className="text-sm font-medium">You're all caught up!</p>
                                <p className="text-xs">No notifications yet.</p>
                            </div>
                        ) : (
                            notifications.map((n) => (
                                <div
                                    key={n.id}
                                    onClick={() => !n.read_at && markAsRead(n.id)}
                                    className={`w-full text-left px-4 py-3 border-b border-gray-50 transition-colors group cursor-pointer ${
                                        n.read_at
                                            ? "bg-white hover:bg-gray-50"
                                            : "bg-blue-50/60 hover:bg-blue-50"
                                    }`}
                                >
                                    <div className="flex items-start gap-3">
                                        {/* Unread dot */}
                                        <div className="mt-1.5 shrink-0">
                                            {!n.read_at ? (
                                                <MdCircle size={8} className="text-[#2d6a7f]" />
                                            ) : (
                                                <div className="w-2 h-2" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            {/* Type badge */}
                                            <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider mb-1 ${typeColors[n.type] ?? "bg-gray-100 text-gray-600"}`}>
                                                {getTypeLabel(n.type)}
                                            </span>
                                            {/* Message */}
                                            <p 
                                                className="text-sm text-gray-700 leading-snug line-clamp-3"
                                                dangerouslySetInnerHTML={{ __html: linkifyHtml(n.message) }}
                                            />
                                            {/* Timestamp */}
                                            <p className="text-[11px] text-gray-400 mt-1">{n.created_at}</p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50">
                        <p className="text-center text-xs text-gray-400 font-medium">
                            Showing last 10 notifications
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
