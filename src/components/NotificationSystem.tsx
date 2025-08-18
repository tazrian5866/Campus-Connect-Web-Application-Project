"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase";

type Notification = {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "assignment" | "post" | "comment" | "general";
  read: boolean;
  created_at: string;
  course_id?: string;
  related_id?: string;
};

export default function NotificationSystem({ userId }: { userId: string }) {
  const sb = supabaseBrowser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    fetchNotifications();
    
    // Subscribe to real-time notifications
    const channel = sb
      .channel('notifications')
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        }, 
        (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
        }
      )
      .subscribe();

    return () => {
      sb.removeChannel(channel);
    };
  }, [userId, sb]);

  async function fetchNotifications() {
    const { data } = await sb
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (data) {
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.read).length);
    }
  }

  async function markAsRead(notificationId: string) {
    const { error } = await sb
      .from("notifications")
      .update({ read: true })
      .eq("id", notificationId);

    if (!error) {
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  }

  async function markAllAsRead() {
    const { error } = await sb
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);

    if (!error) {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    }
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        
        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b hover:bg-gray-50 cursor-pointer ${
                    !notification.read ? "bg-blue-50" : ""
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-sm">{notification.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(notification.created_at).toLocaleString()}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-4 border-t">
              <button
                onClick={() => setShowDropdown(false)}
                className="w-full text-center text-sm text-gray-600 hover:text-gray-800"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}

      {/* Backdrop */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowDropdown(false)}
        ></div>
      )}
    </div>
  );
}

// Helper function to create notifications
export async function createNotification(
  sb: any,
  userId: string,
  title: string,
  message: string,
  type: "assignment" | "post" | "comment" | "general",
  courseId?: string,
  relatedId?: string
) {
  const { error } = await sb.from("notifications").insert({
    user_id: userId,
    title,
    message,
    type,
    course_id: courseId,
    related_id: relatedId,
    read: false
  });

  if (error) {
    console.error("Failed to create notification:", error);
  }
}

// Helper function to notify all course members
export async function notifyCourseMembers(
  sb: any,
  courseId: string,
  title: string,
  message: string,
  type: "assignment" | "post" | "comment" | "general",
  excludeUserId?: string,
  relatedId?: string
) {
  // Get all enrolled users in the course
  const { data: enrollments } = await sb
    .from("enrollments")
    .select("user_id")
    .eq("course_id", courseId);

  // Get course teacher
  const { data: course } = await sb
    .from("courses")
    .select("teacher_id")
    .eq("id", courseId)
    .single();

  const userIds = new Set<string>();
  
  // Add enrolled students
  enrollments?.forEach((e: any) => userIds.add(e.user_id));
  
  // Add teacher
  if (course?.teacher_id) {
    userIds.add(course.teacher_id);
  }

  // Remove the user who triggered the notification
  if (excludeUserId) {
    userIds.delete(excludeUserId);
  }

  // Create notifications for all users
  const notifications = Array.from(userIds).map(userId => ({
    user_id: userId,
    title,
    message,
    type,
    course_id: courseId,
    related_id: relatedId,
    read: false
  }));

  if (notifications.length > 0) {
    const { error } = await sb.from("notifications").insert(notifications);
    if (error) {
      console.error("Failed to create course notifications:", error);
    }
  }
}
