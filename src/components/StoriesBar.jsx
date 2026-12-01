import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import moment from "moment";
import StoryModal from "./StoryModal";
import StoryViewer from "./StoryViewer";
import { useAuth } from "../context/auth";
import Avatar from "./Avatar";
import api from "../api/axios";
import toast from "react-hot-toast";

const StoriesBar = () => {
  const { getToken } = useAuth();

  const [stories, setStories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [viewStory, setViewStory] = useState(null);

  const fetchStories = useCallback(async () => {
    try {
      const token = await getToken();
      const { data } = await api.get("/api/story/get", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.success) {
        setStories(data.stories);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }, [getToken]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStories();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchStories]);

  return (
    <div className="w-full overflow-x-auto no-scrollbar pb-1">
      <div className="flex gap-3">
        {/* Add Story Card */}
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="group relative shrink-0 w-26 sm:w-28 aspect-[3/4] rounded-2xl border-2 border-dashed border-teal-500/40 bg-gradient-to-b from-teal-50/80 to-white dark:from-teal-500/10 dark:to-[#13191b] hover:border-teal-600 transition-all duration-200 flex flex-col items-center justify-center p-3 cursor-pointer shadow-xs"
        >
          <div className="w-10 h-10 rounded-xl bg-teal-700 dark:bg-teal-500 flex items-center justify-center mb-2.5 shadow-sm group-hover:scale-105 transition-transform">
            <Plus className="w-5 h-5 text-white dark:text-[#0d1112]" />
          </div>
          <p className="text-xs font-bold text-[#18201e] dark:text-[#edf2f0] text-center">
            New Story
          </p>
          <p className="font-mono-meta text-[9px] text-[#5f6d68] dark:text-[#8fa09a] mt-0.5">
            24H LIVE
          </p>
        </button>

        {/* Story Cards */}
        {stories
          .filter((story) => story?.user)
          .map((story, index) => (
            <div
              key={story._id || index}
              onClick={() => setViewStory(story)}
              className="group relative shrink-0 w-26 sm:w-28 aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-lg transition-all duration-300 active:scale-[0.98] border border-[#e4e8e6] dark:border-white/10"
              style={{
                background:
                  story.media_type === "text"
                    ? story.background_color ||
                      "linear-gradient(135deg, #0f766e, #0d9488)"
                    : "#0d1112",
              }}
            >
              {story.media_type !== "text" && (
                <div className="absolute inset-0">
                  {story.media_type === "image" ? (
                    <img
                      src={story.media_url}
                      alt={story.user?.full_name || "story"}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-95"
                    />
                  ) : (
                    <video
                      src={story.media_url}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-95"
                      muted
                    />
                  )}
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" />

              <div className="absolute top-2.5 left-2.5 z-10 p-[2px] rounded-full bg-gradient-to-tr from-teal-400 via-emerald-400 to-cyan-400 shadow-sm">
                <Avatar
                  src={story.user?.profile_picture}
                  name={story.user?.full_name || "User"}
                  className="w-7 h-7 ring-2 ring-white dark:ring-[#0d1112]"
                  textClassName="text-[10px]"
                />
              </div>

              {story.media_type === "text" && story.content && (
                <p className="absolute inset-x-3 top-12 z-10 text-white/95 text-xs font-medium line-clamp-3 leading-snug">
                  {story.content}
                </p>
              )}

              <div className="absolute inset-x-2.5 bottom-2.5 z-10">
                <p className="text-[11px] font-bold text-white truncate">
                  {story.user?.full_name}
                </p>
                <p className="font-mono-meta text-[9px] text-white/75 truncate">
                  {moment(story.createdAt).fromNow()}
                </p>
              </div>
            </div>
          ))}
      </div>

      {showModal && (
        <StoryModal setShowModal={setShowModal} fetchStories={fetchStories} />
      )}

      {viewStory && (
        <StoryViewer
          key={viewStory._id}
          viewStory={viewStory}
          setViewStory={setViewStory}
        />
      )}
    </div>
  );
};

export default StoriesBar;
