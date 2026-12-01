import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CheckCheck,
  Heart,
  MessageCircle,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import moment from "moment";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth";
import {
  clearAllNotifications,
  markNotificationsRead,
} from "../features/notifications/notificationsSlice";
import {
  isSoundEnabled,
  playNotificationSound,
  setSoundEnabled,
  unlockNotificationAudio,
} from "../utils/notificationSound";
import Avatar from "./Avatar";

const getTypeMeta = (type) => {
  switch (type) {
    case "message":
      return {
        Icon: MessageCircle,
        badgeClass: "bg-teal-600 text-white",
      };
    case "like":
      return {
        Icon: Heart,
        badgeClass: "bg-rose-500 text-white",
      };
    case "follow":
      return {
        Icon: UserPlus,
        badgeClass: "bg-emerald-600 text-white",
      };
    case "connection_request":
      return {
        Icon: Users,
        badgeClass: "bg-sky-600 text-white",
      };
    case "connection_accepted":
      return {
        Icon: UserCheck,
        badgeClass: "bg-teal-700 text-white",
      };
    default:
      return {
        Icon: Bell,
        badgeClass: "bg-teal-600 text-white",
      };
  }
};

const NotificationBell = () => {
  const { items } = useSelector((state) => state.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { getToken } = useAuth();

  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState("all"); // 'all' | 'unread'
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const containerRef = useRef(null);

  const unreadCount = items.filter((n) => !n.read).length;
  const visibleItems =
    filter === "unread" ? items.filter((n) => !n.read) : items;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) {
      unlockNotificationAudio();
      playNotificationSound(true);
    }
  };

  const handleItemClick = async (notification) => {
    setOpen(false);
    if (!notification.read) {
      const token = await getToken();
      dispatch(
        markNotificationsRead({ token, notificationId: notification._id })
      );
    }
    navigate(notification.link || "/");
  };

  const handleMarkAllRead = async () => {
    const token = await getToken();
    dispatch(markNotificationsRead({ token, all: true }));
  };

  const handleClear = async () => {
    const token = await getToken();
    dispatch(clearAllNotifications(token));
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          unlockNotificationAudio();
          setOpen((prev) => !prev);
        }}
        aria-label="Notifications"
        title="Notifications"
        className={`relative p-2 rounded-xl transition cursor-pointer ${
          open
            ? "bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300"
            : "bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-teal-700 dark:bg-teal-400 text-white dark:text-[#0d1112] text-[10px] font-bold flex items-center justify-center shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50">
          {/* Header */}
          <div className="px-4 py-3 border-b border-[#e4e8e6] dark:border-white/[0.07] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <span className="font-mono-meta text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleSound}
                title={
                  soundOn
                    ? "Mute notification sound"
                    : "Enable notification sound"
                }
                className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                  soundOn
                    ? "text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-500/10"
                    : "text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/5"
                }`}
              >
                {soundOn ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  title="Mark all as read"
                  className="p-1.5 rounded-lg text-[#5f6d68] dark:text-[#8fa09a] hover:text-teal-700 dark:hover:text-teal-300 hover:bg-[#f3f5f4] dark:hover:bg-white/5 transition cursor-pointer"
                >
                  <CheckCheck className="w-4 h-4" />
                </button>
              )}

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear notifications"
                  className="p-1.5 rounded-lg text-[#5f6d68] dark:text-[#8fa09a] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Filter Pills */}
          <div className="px-4 py-2 border-b border-[#e4e8e6]/70 dark:border-white/[0.06] flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                filter === "all"
                  ? "bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112]"
                  : "text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/5"
              }`}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter("unread")}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                filter === "unread"
                  ? "bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112]"
                  : "text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/5"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {/* List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-[#e4e8e6]/60 dark:divide-white/[0.05]">
            {visibleItems.length > 0 ? (
              visibleItems.map((n) => {
                const { Icon: TypeIcon, badgeClass } = getTypeMeta(n.type);
                return (
                  <button
                    type="button"
                    key={n._id}
                    onClick={() => handleItemClick(n)}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 transition cursor-pointer ${
                      n.read
                        ? "hover:bg-[#f3f5f4]/80 dark:hover:bg-white/[0.03]"
                        : "bg-teal-50/60 dark:bg-teal-500/[0.06] hover:bg-teal-50 dark:hover:bg-teal-500/10"
                    }`}
                  >
                    <div className="relative shrink-0 mt-0.5">
                      <Avatar
                        src={n.sender?.profile_picture}
                        name={n.sender?.full_name || "User"}
                        className="w-10 h-10"
                        textClassName="text-xs"
                      />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#13191b] ${badgeClass}`}
                      >
                        <TypeIcon className="w-2.5 h-2.5" />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#18201e] dark:text-[#edf2f0] leading-snug">
                        <span className="font-bold">
                          {n.sender?.full_name}
                        </span>{" "}
                        <span className="text-[#5f6d68] dark:text-[#8fa09a]">
                          {n.type === "message"
                            ? `messaged: "${n.text}"`
                            : n.text}
                        </span>
                      </p>
                      <p className="font-mono-meta text-[10px] text-[#5f6d68] dark:text-[#8fa09a] mt-1">
                        {moment(n.createdAt).fromNow()}
                      </p>
                    </div>

                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0 mt-2" />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="py-10 px-4 text-center space-y-2">
                <Bell className="w-6 h-6 text-[#5f6d68]/40 mx-auto" />
                <p className="text-xs font-semibold text-[#18201e] dark:text-[#edf2f0]">
                  {filter === "unread"
                    ? "All caught up!"
                    : "No notifications yet"}
                </p>
                <p className="text-[11px] text-[#5f6d68] dark:text-[#8fa09a]">
                  Likes, follows, connections, and messages appear here live.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
