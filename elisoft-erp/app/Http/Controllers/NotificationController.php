<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * Return the latest unread notifications as JSON (for the bell dropdown).
     */
    public function index(Request $request)
    {
        if ($request->wantsJson()) {
            $notifications = $request->user()
                ->notifications()
                ->latest()
                ->take(10)
                ->get()
                ->map(fn($n) => [
                    'id'         => $n->id,
                    'type'       => $n->data['type'] ?? 'notification',
                    'message'    => $n->data['message'] ?? 'You have a new notification.',
                    'read_at'    => $n->read_at,
                    'created_at' => $n->created_at->diffForHumans(),
                ]);

            return response()->json([
                'notifications' => $notifications,
                'unreadCount'   => $request->user()->unreadNotifications()->count(),
            ]);
        }

        // Return full page for Inertia
        $paginatedNotifications = $request->user()
            ->notifications()
            ->latest()
            ->paginate(15);
            
        // Map to ensure structured data for the frontend
        $paginatedNotifications->getCollection()->transform(fn($n) => [
            'id' => $n->id,
            'type' => $n->data['type'] ?? 'notification',
            'message' => $n->data['message'] ?? 'You have a new notification.',
            'read_at' => $n->read_at,
            'created_at' => $n->created_at->diffForHumans(),
        ]);

        return \Inertia\Inertia::render('Notifications/Index', [
            'notifications' => $paginatedNotifications,
            'openId' => $request->query('open_id'),
        ]);
    }

    /**
     * Mark a single notification as read.
     */
    public function markAsRead(Request $request, string $id)
    {
        $notification = $request->user()->notifications()->findOrFail($id);
        $notification->markAsRead();

        return response()->json(['success' => true]);
    }

    /**
     * Mark all notifications as read.
     */
    public function markAllAsRead(Request $request)
    {
        $request->user()->unreadNotifications->markAsRead();

        return response()->json(['success' => true]);
    }
}
