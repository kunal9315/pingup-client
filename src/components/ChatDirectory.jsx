import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Search, Users } from "lucide-react";
import Avatar from "./Avatar";

/**
 * Shared full-height conversation directory for Messages and ChatBox split panes.
 */
const ChatDirectory = ({ activeUserId }) => {
  const { connections } = useSelector((state) => state.connections);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const filteredConnections = connections.filter((user) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      user.full_name?.toLowerCase().includes(q) ||
      user.username?.toLowerCase().includes(q) ||
      user.bio?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#13191b]">
      {/* Header + Filter */}
      <div className="p-4 border-b border-[#e4e8e6] dark:border-white/[0.07] space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
            Conversations
          </h2>
          <span className="font-mono-meta text-[11px] px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-500/12 text-teal-700 dark:text-teal-300 font-semibold">
            {connections.length}
          </span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-[#5f6d68] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter people..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#f3f5f4] dark:bg-white/[0.05] border border-transparent focus:border-teal-600/50 outline-none text-[#18201e] dark:text-[#edf2f0] placeholder-[#5f6d68] dark:placeholder-[#8fa09a]"
          />
        </div>
      </div>

      {/* Threads */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredConnections.length > 0 ? (
          filteredConnections.map((user) => {
            const isActive = user._id === activeUserId;
            return (
              <button
                type="button"
                key={user._id}
                onClick={() => navigate(`/messages/${user._id}`)}
                className={`w-full text-left flex items-center gap-3 p-3 rounded-xl transition cursor-pointer ${
                  isActive
                    ? "bg-teal-50 dark:bg-teal-500/12 border border-teal-500/20"
                    : "hover:bg-[#f3f5f4] dark:hover:bg-white/[0.04] border border-transparent"
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={user.profile_picture}
                    name={user.full_name}
                    className="size-11"
                    textClassName="text-xs"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#13191b]" />
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-bold truncate ${
                      isActive
                        ? "text-teal-800 dark:text-teal-300"
                        : "text-[#18201e] dark:text-[#edf2f0]"
                    }`}
                  >
                    {user.full_name}
                  </p>
                  <p className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
                    @{user.username}
                  </p>
                </div>
              </button>
            );
          })
        ) : (
          <div className="py-12 px-4 text-center space-y-2">
            <Users className="w-6 h-6 text-[#5f6d68]/50 mx-auto" />
            <p className="text-xs font-semibold text-[#18201e] dark:text-[#edf2f0]">
              {connections.length === 0
                ? "No connections yet"
                : "No matches found"}
            </p>
            {connections.length === 0 && (
              <button
                type="button"
                onClick={() => navigate("/discover")}
                className="mt-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-700 text-white cursor-pointer"
              >
                Find People
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatDirectory;
