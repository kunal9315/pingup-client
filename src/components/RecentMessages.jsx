import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import moment from "moment";
import { useAuth } from "../context/auth";
import Avatar from "./Avatar";
import api from "../api/axios";
import toast from "react-hot-toast";
import { MessageCircle } from "lucide-react";

const RecentMessages = () => {
  const [messages, setMessages] = useState([]);
  const { user, getToken } = useAuth();

  const fetchRecentMessages = useCallback(async () => {
    try {
      const token = await getToken();
      const { data } = await api.get("/api/user/recent-messages", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        const groupedMessages = data.messages.reduce((acc, message) => {
          const senderId = message.from_user_id?._id;
          if (!senderId) return acc;
          if (
            !acc[senderId] ||
            new Date(message.createdAt) > new Date(acc[senderId].createdAt)
          ) {
            acc[senderId] = message;
          }
          return acc;
        }, {});

        const sortedMessages = Object.values(groupedMessages).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        setMessages(sortedMessages);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [getToken]);

  useEffect(() => {
    if (!user) return;
    const initialTimer = setTimeout(() => {
      fetchRecentMessages();
    }, 0);
    const intervalId = setInterval(fetchRecentMessages, 30000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [user, fetchRecentMessages]);

  return (
    <div className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-4 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-mono-meta text-[11px] font-semibold uppercase tracking-wider text-[#5f6d68] dark:text-[#8fa09a]">
          Recent Messages
        </h3>
        <Link
          to="/messages"
          className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
        >
          Open Inbox
        </Link>
      </div>

      {messages.length > 0 ? (
        <div className="flex flex-col gap-1 max-h-64 overflow-y-auto no-scrollbar">
          {messages.map((message, index) => (
            <Link
              to={`/messages/${message.from_user_id._id}`}
              key={message._id || index}
              className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-[#f3f5f4] dark:hover:bg-white/[0.05] transition"
            >
              <Avatar
                src={message.from_user_id.profile_picture}
                name={message.from_user_id.full_name}
                className="w-9 h-9 shrink-0"
                textClassName="text-[11px]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#18201e] dark:text-[#edf2f0] truncate">
                    {message.from_user_id.full_name}
                  </p>
                  <p className="font-mono-meta text-[10px] text-[#5f6d68] dark:text-[#8fa09a] shrink-0">
                    {moment(message.createdAt).fromNow()}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 mt-0.5">
                  <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] truncate">
                    {message.text ? message.text : "Sent a photo"}
                  </p>
                  {!message.seen && (
                    <span className="w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400 shrink-0" />
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="py-6 text-center space-y-1.5">
          <MessageCircle className="w-5 h-5 text-[#5f6d68]/40 mx-auto" />
          <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a]">
            No recent conversations yet
          </p>
        </div>
      )}
    </div>
  );
};

export default RecentMessages;
