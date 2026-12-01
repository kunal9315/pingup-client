import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ImageIcon, SendHorizonal, User, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/auth";
import Avatar from "../components/Avatar";
import ChatDirectory from "../components/ChatDirectory";
import api from "../api/axios";
import {
  addMessage,
  fetchMessages,
  resetMessages,
} from "../features/messages/messagesSlice";
import toast from "react-hot-toast";
import moment from "moment";
import Loading from "../components/Loading";

const ChatBox = () => {
  const { messages } = useSelector((state) => state.messages);
  const { userId } = useParams();
  const { getToken } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [sending, setSending] = useState(false);
  const [fetchedUser, setFetchedUser] = useState(null);
  const messagesEndRef = useRef(null);

  const connections = useSelector((state) => state.connections.connections);

  const user = useMemo(
    () => connections.find((c) => c._id === userId) || fetchedUser,
    [connections, userId, fetchedUser]
  );

  const fetchUserMessages = useCallback(async () => {
    try {
      const token = await getToken();
      dispatch(fetchMessages({ token, userId }));
    } catch (error) {
      toast.error(error.message);
    }
  }, [dispatch, getToken, userId]);

  const sendMessage = async () => {
    if (sending || (!text.trim() && !image)) return;

    setSending(true);
    try {
      const token = await getToken();
      const formData = new FormData();
      formData.append("to_user_id", userId);
      formData.append("text", text);
      if (image) formData.append("image", image);

      const { data } = await api.post("/api/message/send", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (data.success) {
        setText("");
        setImage(null);
        dispatch(addMessage(data.message));
      } else {
        throw new Error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    fetchUserMessages();

    return () => {
      dispatch(resetMessages());
      setFetchedUser(null);
    };
  }, [fetchUserMessages, dispatch]);

  useEffect(() => {
    const matched = connections.find((c) => c._id === userId);
    if (matched) return;

    let active = true;
    const loadProfile = async () => {
      try {
        const token = await getToken();
        const { data } = await api.post(
          "/api/user/profiles",
          { profileId: userId },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (active && data.success) setFetchedUser(data.profile);
      } catch {
        // Ignore silent fallback error
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [connections, userId, getToken]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-full w-full flex overflow-hidden">
      {/* Desktop Left Directory Pane */}
      <div className="hidden md:block w-80 lg:w-96 shrink-0 h-full border-r border-[#e4e8e6] dark:border-white/[0.07]">
        <ChatDirectory activeUserId={userId} />
      </div>

      {/* Full-Height Active Conversation Pane */}
      <div className="flex-1 flex flex-col min-w-0 h-full bg-[#f3f5f4]/60 dark:bg-[#0d1112]">
        {!user ? (
          <Loading height="100%" label="Opening conversation..." />
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 h-15 shrink-0 border-b border-[#e4e8e6] dark:border-white/[0.07] bg-white/90 dark:bg-[#13191b]/95">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => navigate("/messages")}
                  className="md:hidden p-2 rounded-xl hover:bg-[#f3f5f4] dark:hover:bg-white/10 text-[#5f6d68] dark:text-[#8fa09a] transition cursor-pointer"
                  aria-label="Back to messages"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div
                  onClick={() => navigate(`/profile/${user._id}`)}
                  className="flex items-center gap-3 cursor-pointer min-w-0"
                >
                  <div className="relative shrink-0">
                    <Avatar
                      src={user.profile_picture}
                      name={user.full_name}
                      className="size-10 ring-2 ring-teal-500/20"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#13191b]" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#18201e] dark:text-white truncate">
                      {user.full_name}
                    </p>
                    <p className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
                      @{user.username}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/profile/${user._id}`)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-[#18201e] dark:text-[#edf2f0] transition cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">View Profile</span>
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
              <div className="space-y-3 max-w-4xl mx-auto">
                {messages.length === 0 && (
                  <div className="py-16 text-center space-y-2">
                    <Avatar
                      src={user.profile_picture}
                      name={user.full_name}
                      className="w-16 h-16 mx-auto ring-4 ring-teal-500/15"
                      textClassName="text-lg"
                    />
                    <p className="text-sm font-bold text-[#18201e] dark:text-white">
                      Say hello to {user.full_name}
                    </p>
                    <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a]">
                      Messages are delivered live in real time.
                    </p>
                  </div>
                )}

                {messages
                  .toSorted(
                    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
                  )
                  .map((message, index) => {
                    const isIncoming = message.to_user_id !== user._id;

                    return (
                      <div
                        key={message._id || index}
                        className={`flex flex-col ${
                          isIncoming ? "items-start" : "items-end"
                        }`}
                      >
                        <div
                          className={`p-3.5 text-sm max-w-[82%] sm:max-w-md rounded-2xl shadow-xs ${
                            isIncoming
                              ? "bg-white dark:bg-[#13191b] text-[#18201e] dark:text-[#edf2f0] border border-[#e4e8e6] dark:border-white/[0.08] rounded-bl-sm"
                              : "bg-teal-700 dark:bg-teal-600 text-white rounded-br-sm"
                          }`}
                        >
                          {message.message_type === "image" && (
                            <img
                              src={message.media_url}
                              alt="attachment"
                              className="w-full max-w-xs rounded-xl mb-1.5 object-cover"
                            />
                          )}
                          {message.text && (
                            <p className="leading-relaxed break-words">
                              {message.text}
                            </p>
                          )}
                        </div>
                        <span className="font-mono-meta text-[10px] text-[#5f6d68] dark:text-[#8fa09a] mt-1 px-1">
                          {moment(message.createdAt).format("h:mm A")}
                        </span>
                      </div>
                    );
                  })}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Bottom Composer */}
            <div className="p-3 sm:p-4 border-t border-[#e4e8e6] dark:border-white/[0.07] bg-white/90 dark:bg-[#13191b]/95">
              <div className="max-w-4xl mx-auto">
                {image && (
                  <div className="mb-2 inline-flex items-center gap-2 p-2 rounded-2xl bg-[#f3f5f4] dark:bg-white/5 border border-[#e4e8e6] dark:border-white/10">
                    <img
                      src={URL.createObjectURL(image)}
                      alt="Preview"
                      className="h-12 w-12 object-cover rounded-xl"
                    />
                    <span className="text-xs text-[#18201e] dark:text-[#edf2f0] max-w-40 truncate">
                      {image.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setImage(null)}
                      className="p-1 rounded-full hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-[#5f6d68] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2.5 pl-4 pr-2 py-2 bg-[#f3f5f4] dark:bg-white/[0.05] border border-[#e4e8e6] dark:border-white/10 rounded-full">
                  <input
                    type="text"
                    className="flex-1 bg-transparent outline-none text-sm text-[#18201e] dark:text-[#edf2f0] placeholder-[#5f6d68] dark:placeholder-[#8fa09a]"
                    placeholder="Write a message..."
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    onChange={(e) => setText(e.target.value)}
                    value={text}
                  />

                  <label
                    htmlFor="chat-image"
                    className="p-2 rounded-full hover:bg-white dark:hover:bg-white/10 text-[#5f6d68] dark:text-[#8fa09a] cursor-pointer transition"
                    title="Attach image"
                  >
                    <ImageIcon className="w-5 h-5" />
                    <input
                      type="file"
                      id="chat-image"
                      accept="image/*"
                      hidden
                      onChange={(e) => setImage(e.target.files[0])}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={sendMessage}
                    disabled={sending || (!text.trim() && !image)}
                    className="bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 disabled:opacity-40 active:scale-95 cursor-pointer text-white dark:text-[#0d1112] p-2.5 rounded-full transition shadow-xs"
                    aria-label="Send message"
                  >
                    <SendHorizonal className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatBox;
