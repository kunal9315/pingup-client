import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import Avatar from "./Avatar";

const Notification = ({ t, notification, message }) => {
  const navigate = useNavigate();

  const sender = notification?.sender || message?.from_user_id;
  const bodyText = notification
    ? notification.type === "message"
      ? notification.text || "Sent you an image"
      : notification.text
    : message?.text
    ? message.text.slice(0, 56) + (message.text.length > 56 ? "..." : "")
    : "Sent you an image";

  const targetLink =
    notification?.link ||
    (message?.from_user_id?._id
      ? `/messages/${message.from_user_id._id}`
      : "/");

  if (!sender) return null;

  return (
    <div className="max-w-sm w-full bg-white/95 dark:bg-[#13191b]/95 backdrop-blur-xl shadow-xl shadow-black/10 dark:shadow-black/50 rounded-2xl flex items-center border border-[#e4e8e6] dark:border-white/10 overflow-hidden transition-all duration-200 hover:scale-[1.02]">
      <div className="flex-1 p-3.5 min-w-0">
        <div className="flex items-center gap-3">
          <div className="relative flex-shrink-0">
            <Avatar
              src={sender.profile_picture}
              name={sender.full_name}
              className="h-10 w-10 ring-2 ring-teal-500/20"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#13191b]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#18201e] dark:text-[#edf2f0] truncate">
              {sender.full_name}
            </p>
            <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] truncate mt-0.5">
              {bodyText}
            </p>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          navigate(targetLink);
          toast.dismiss(t.id);
        }}
        className="self-stretch px-4 flex items-center gap-1 border-l border-[#e4e8e6] dark:border-white/10 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-500/10 transition cursor-pointer"
      >
        Open
        <ArrowUpRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default Notification;
