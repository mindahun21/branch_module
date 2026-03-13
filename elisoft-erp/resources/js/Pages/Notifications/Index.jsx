import React, { useState, useEffect } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import axios from 'axios';
import {
    MdNotifications,
    MdNotificationsNone,
    MdChevronRight,
    MdCircle,
    MdOpenInNew
} from 'react-icons/md';

export default function Index({ notifications: initialNotifications, openId }) {
    const [notifications, setNotifications] = useState(initialNotifications.data);
    const [pagination, setPagination] = useState({
        current_page: initialNotifications.current_page,
        last_page: initialNotifications.last_page,
        next_page_url: initialNotifications.next_page_url,
    });
    const [loadingMore, setLoadingMore] = useState(false);
    
    // Accordion state - null means all closed, otherwise holds the ID of open notification
    const [expandedId, setExpandedId] = useState(openId || (notifications.length > 0 ? notifications[0].id : null));

    // Handle scroll pagination
    useEffect(() => {
        const handleScroll = () => {
            if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 500 && !loadingMore && pagination.next_page_url) {
                loadMore();
            }
        };
        
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [pagination.next_page_url, loadingMore]);

    const loadMore = async () => {
        setLoadingMore(true);
        try {
            const res = await axios.get(pagination.next_page_url);
            setNotifications(prev => [...prev, ...res.data.data]);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                next_page_url: res.data.next_page_url,
            });
        } catch (error) {
            console.error("Failed to load more notifications", error);
        } finally {
            setLoadingMore(false);
        }
    };

    const toggleAccordion = async (id, isUnread) => {
        setExpandedId(prevId => prevId === id ? null : id);
        
        // Mark as read when expanded
        if (isUnread) {
            try {
                await axios.post(route('notifications.read', id));
                setNotifications(prev => prev.map(n => 
                    n.id === id ? { ...n, read_at: new Date().toISOString() } : n
                ));
            } catch (error) {
                console.error("Failed to mark as read", error);
            }
        }
    };

    const markAllAsRead = async () => {
        try {
            await axios.post(route('notifications.read-all'));
            setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date().toISOString() })));
        } catch (error) {
            console.error("Failed to mark all as read", error);
        }
    };

    const typeColors = {
        user_welcome: "bg-blue-100 text-blue-700 border-blue-200",
        bolo_expiry: "bg-red-100 text-red-700 border-red-200",
        rent_expiry: "bg-orange-100 text-orange-700 border-orange-200",
        utility_overdue: "bg-yellow-100 text-yellow-700 border-yellow-200",
        vehicle_service: "bg-purple-100 text-purple-700 border-purple-200",
        branch_request_alert: "bg-emerald-100 text-emerald-700 border-emerald-200",
        branch_assigned_alert: "bg-[#2d6a7f]/20 text-[#2d6a7f] border-[#2d6a7f]/30",
        agreement_review_alert: "bg-amber-100 text-amber-700 border-amber-200",
        agreement_approved_alert: "bg-emerald-100 text-emerald-700 border-emerald-200",
        agreement_expiry_alert: "bg-red-100 text-red-700 border-red-200",
    };

    const getTypeLabel = (type) => type?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) ?? "System Alert";

    // Split HTML to extract link
    const extractLinkInfo = (html) => {
        if (!html) return { text: "", link: null, linkText: null };
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        
        const anchor = tempDiv.querySelector('a');
        if (anchor) {
            const linkHref = anchor.getAttribute('href');
            const linkText = anchor.textContent;
            
            // Remove the anchor from HTML for the main text
            anchor.remove();
            let remainingHtml = tempDiv.innerHTML.trim();
            // Clean up trailing br tags
            remainingHtml = remainingHtml.replace(/<br\s*\/?>\s*$/gi, '');
            
            return {
                html: remainingHtml,
                linkHref,
                linkText: linkText || "View Details"
            };
        }
        
        return { html, linkHref: null, linkText: null };
    };

    return (
        <AuthenticatedLayout>
            <Head title="Notifications Center" />

            <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 max-w-4xl mx-auto">
                <div>
                    <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
                        <MdNotifications className="text-[#2d6a7f]" />
                        Notifications Center
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        System alerts, tasks, and important updates require your attention.
                    </p>
                </div>

                {notifications.some(n => !n.read_at) && (
                    <button
                        onClick={markAllAsRead}
                        className="px-4 py-2 text-sm font-bold text-[#2d6a7f] bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-all"
                    >
                        Mark All as Read
                    </button>
                )}
            </div>

            <div className="max-w-4xl mx-auto">
                {notifications.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 py-16 flex flex-col items-center justify-center text-center">
                        <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                            <MdNotificationsNone size={32} className="text-gray-300" />
                        </div>
                        <h2 className="text-lg font-bold text-gray-800">No Notifications</h2>
                        <p className="text-gray-500 mt-1 max-w-xs">
                            You're all caught up! You don't have any new alerts or tasks assigned right now.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3 pb-8">
                        {notifications.map((notification) => {
                            const isExpanded = expandedId === notification.id;
                            const isUnread = !notification.read_at;
                            const typeColorClass = typeColors[notification.type] || "bg-gray-100 text-gray-700 border-gray-200";
                            const { html, linkHref, linkText } = extractLinkInfo(notification.message);

                            return (
                                <div 
                                    key={notification.id}
                                    className={`bg-white rounded-xl border shadow-sm overflow-hidden transition-all duration-300 ${isExpanded ? 'ring-2 ring-[#2d6a7f]/20 border-[#2d6a7f]' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                    {/* Accordion Header */}
                                    <div 
                                        className={`px-5 py-4 cursor-pointer flex items-center gap-4 transition-colors ${isExpanded ? 'bg-gray-50/50' : 'hover:bg-gray-50'}`}
                                        onClick={() => toggleAccordion(notification.id, isUnread)}
                                    >
                                        <div className="shrink-0 pt-0.5">
                                            {isUnread ? (
                                                <MdCircle size={10} className="text-[#2d6a7f] animate-pulse" />
                                            ) : (
                                                <div className="w-2.5 h-2.5 rounded-full bg-gray-200" />
                                            )}
                                        </div>
                                        
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                                <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${typeColorClass} w-max`}>
                                                    {getTypeLabel(notification.type)}
                                                </span>
                                                <span className="text-xs text-gray-400 font-medium">
                                                    {notification.created_at}
                                                </span>
                                            </div>
                                            
                                            {/* Preview mode just shows text string with hidden overflow */}
                                            <div 
                                                className={`text-sm text-gray-700 ${!isExpanded ? 'line-clamp-1' : ''}`}
                                            >
                                                {!isExpanded ? (
                                                    <span dangerouslySetInnerHTML={{ __html: html }} />
                                                ) : (
                                                    <span className="font-semibold text-gray-900 line-clamp-1">
                                                        Task / Alert Overview
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="shrink-0 text-gray-400">
                                            <MdChevronRight size={24} className={`transition-transform duration-300 ${isExpanded ? 'rotate-90 text-[#2d6a7f]' : ''}`} />
                                        </div>
                                    </div>
                                    
                                    {/* Accordion Body */}
                                    <div 
                                        className={`transition-all duration-300 ease-in-out origin-top ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
                                    >
                                        <div className="p-5 pt-2 border-t border-gray-100">
                                            <div 
                                                className="text-gray-700 text-base leading-relaxed prose prose-sm max-w-none"
                                                dangerouslySetInnerHTML={{ __html: html }}
                                            />
                                            
                                            {linkHref && (
                                                <div className="mt-6 flex justify-end">
                                                    <a
                                                        href={linkHref}
                                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2d6a7f] text-white rounded-lg font-bold text-sm shadow-md hover:bg-[#255768] hover:shadow-lg transition-all active:scale-95"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        {linkText}
                                                        <MdOpenInNew size={16} />
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        
                        {loadingMore && (
                            <div className="py-6 flex justify-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2d6a7f]"></div>
                            </div>
                        )}
                        
                        {!pagination.next_page_url && notifications.length > 0 && (
                            <div className="py-8 text-center text-sm text-gray-400 font-medium">
                                No more notifications to load.
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
