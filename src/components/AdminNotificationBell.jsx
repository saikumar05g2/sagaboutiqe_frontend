import React, { useEffect, useRef, useState } from "react";
import { adminApi } from "../api/adminApi";

export default function AdminNotificationBell({ onSelectOrder }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const prevUnreadRef = useRef(0);

  const fetchNotifications = async () => {
    try {
      const res = await adminApi.getNotifications();
      const { notifications: list = [], unreadCount: count = 0 } =
        res.data.data || {};

      // Trigger browser notification if a new unread order arrived
      if (count > prevUnreadRef.current && list.length > 0) {
        const latest = list[0];
        if ("Notification" in window && Notification.permission === "granted") {
          new Notification(latest.title, { body: latest.message });
        }
      }

      prevUnreadRef.current = count;
      setNotifications(list);
      setUnreadCount(count);
    } catch {
      // Silently ignore transient polling errors
    }
  };

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleMarkRead = async (n) => {
    if (!n.isRead) {
      await adminApi.markNotificationRead(n.id);
      fetchNotifications();
    }
    if (onSelectOrder && n.orderId) {
      onSelectOrder(n.orderId);
    }
    setOpen(false);
  };

  const handleMarkAllRead = async () => {
    await adminApi.markAllNotificationsRead();
    fetchNotifications();
  };

  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Admin Notifications"
        style={{
          position: "relative",
          background: "#ffffff",
          border: "1px solid #e5e0d8",
          borderRadius: "999px",
          padding: "7px 12px",
          cursor: "pointer",
          fontWeight: 700,
          color: "#1b4332",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <span>Alerts</span>
        {unreadCount > 0 && (
          <span
            style={{
              backgroundColor: "#b91c1c",
              color: "#ffffff",
              fontSize: "0.7rem",
              fontWeight: 700,
              borderRadius: "999px",
              padding: "1px 6px",
              minWidth: "18px",
              textAlign: "center",
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            right: 0,
            top: "42px",
            width: "320px",
            maxHeight: "380px",
            overflowY: "auto",
            backgroundColor: "#ffffff",
            border: "1px solid #e5e0d8",
            borderRadius: "12px",
            boxShadow: "0 14px 36px rgba(0,0,0,0.16)",
            zIndex: 1200,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 14px",
              borderBottom: "1px solid #f0ece3",
              backgroundColor: "#faf8f5",
            }}
          >
            <strong style={{ fontSize: "0.86rem", color: "#1b4332" }}>
              Notifications
            </strong>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                style={{
                  background: "none",
                  border: "none",
                  color: "#c5a059",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Mark all read
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div
              style={{
                padding: "18px",
                fontSize: "0.84rem",
                color: "#6b7280",
                textAlign: "center",
              }}
            >
              No notifications yet.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleMarkRead(n)}
                style={{
                  padding: "10px 14px",
                  borderBottom: "1px solid #f5f2eb",
                  backgroundColor: n.isRead ? "#ffffff" : "#f0f7f4",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#1b4332",
                  }}
                >
                  {n.title}
                </div>
                <div
                  style={{
                    fontSize: "0.78rem",
                    color: "#4b5563",
                    marginTop: "2px",
                  }}
                >
                  {n.message}
                </div>
                <div
                  style={{
                    fontSize: "0.68rem",
                    color: "#9ca3af",
                    marginTop: "4px",
                  }}
                >
                  {new Date(n.createdAt).toLocaleString("en-IN")}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
