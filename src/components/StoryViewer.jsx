import { BadgeCheck, X } from "lucide-react";
import moment from "moment";
import { useEffect, useState } from "react";
import Avatar from "./Avatar";

const StoryViewer = ({ viewStory, setViewStory }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let timer, progressInterval;

    if (viewStory && viewStory.media_type !== "video") {
      const duration = 10000;
      const stepTime = 100;
      let elapsed = 0;

      progressInterval = setInterval(() => {
        elapsed += stepTime;
        setProgress((elapsed / duration) * 100);
      }, stepTime);

      timer = setTimeout(() => {
        setViewStory(null);
      }, duration);
    }

    return () => {
      clearTimeout(timer);
      clearInterval(progressInterval);
    };
  }, [viewStory, setViewStory]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setViewStory(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setViewStory]);

  if (!viewStory) return null;

  const renderContent = () => {
    switch (viewStory.media_type) {
      case "image":
        return (
          <img
            src={viewStory.media_url}
            alt="story"
            className="max-w-full max-h-[82vh] object-contain rounded-2xl shadow-2xl"
          />
        );
      case "video":
        return (
          <video
            onEnded={() => setViewStory(null)}
            src={viewStory.media_url}
            className="max-w-full max-h-[82vh] rounded-2xl shadow-2xl"
            controls
            autoPlay
          />
        );
      case "text":
        return (
          <div className="w-full max-w-md aspect-[9/16] max-h-[80vh] rounded-3xl flex items-center justify-center p-8 text-white text-2xl font-bold font-display text-center leading-relaxed shadow-2xl border border-white/15">
            {viewStory.content}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      className="fixed inset-0 h-screen z-50 flex items-center justify-center p-4 backdrop-blur-xl"
      style={{
        backgroundColor:
          viewStory.media_type === "text"
            ? viewStory.background_color || "#0f766e"
            : "rgba(13, 17, 18, 0.95)",
      }}
    >
      {viewStory.media_type !== "video" && (
        <div className="absolute top-3 inset-x-4 max-w-xl mx-auto h-1 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full bg-teal-400 rounded-full transition-all duration-100 linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="absolute top-7 left-4 sm:left-6 flex items-center gap-3 py-2 px-3.5 backdrop-blur-xl rounded-full bg-black/45 border border-white/10">
        <Avatar
          src={viewStory.user?.profile_picture}
          name={viewStory.user?.full_name || "User"}
          className="size-8 ring-2 ring-white/40"
          textClassName="text-[10px]"
        />
        <div className="text-white">
          <div className="text-sm font-bold flex items-center gap-1">
            <span>{viewStory.user?.full_name}</span>
            <BadgeCheck className="w-4 h-4 text-teal-400" />
          </div>
          <p className="font-mono-meta text-[10px] text-white/70">
            {moment(viewStory.createdAt).fromNow()}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setViewStory(null)}
        className="absolute top-7 right-4 sm:right-6 p-2.5 rounded-full bg-black/45 hover:bg-black/75 border border-white/10 text-white transition cursor-pointer"
        aria-label="Close story"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="w-full max-w-2xl flex items-center justify-center">
        {renderContent()}
      </div>
    </div>
  );
};

export default StoryViewer;
