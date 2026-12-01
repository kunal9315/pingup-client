import { MessageCircle } from "lucide-react";
import ChatDirectory from "../components/ChatDirectory";

const Messages = () => {
  return (
    <div className="h-full w-full flex overflow-hidden">
      {/* Left Conversation List */}
      <div className="w-full md:w-80 lg:w-96 shrink-0 h-full border-r border-[#e4e8e6] dark:border-white/[0.07]">
        <ChatDirectory />
      </div>

      {/* Right Empty Chat Stage */}
      <div className="hidden md:flex flex-1 flex-col items-center justify-center p-8 text-center bg-[#f3f5f4]/60 dark:bg-[#0d1112]">
        <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-500/12 text-teal-700 dark:text-teal-300 flex items-center justify-center mb-4">
          <MessageCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
          Select a conversation
        </h2>
        <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] max-w-sm mt-1.5 leading-relaxed">
          Choose someone from the left panel to open your full-screen real-time
          chat thread.
        </p>
      </div>
    </div>
  );
};

export default Messages;
