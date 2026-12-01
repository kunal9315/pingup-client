import { useAuth } from "../context/auth";
import { Sparkle, TextIcon, Upload, X } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";

const StoryModal = ({ setShowModal, fetchStories }) => {
  const bgColors = [
    "#0f766e",
    "#0369a1",
    "#334155",
    "#047857",
    "#475569",
    "#1e293b",
  ];

  const [mode, setMode] = useState("text");
  const [background, setBackground] = useState(bgColors[0]);
  const [text, setText] = useState("");
  const [media, setMedia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const { getToken } = useAuth();

  const MAX_VIDEO_DURATION = 60;
  const MAX_VIDEO_SIZE_MB = 50;

  const handleMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith("video")) {
      if (file.size > MAX_VIDEO_SIZE_MB * 1024 * 1024) {
        toast.error(`Video file size cannot exceed ${MAX_VIDEO_SIZE_MB}MB.`);
        setMedia(null);
        setPreviewUrl(null);
        return;
      }

      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        if (video.duration > MAX_VIDEO_DURATION) {
          toast.error("Video duration cannot exceed 1 minute.");
          setMedia(null);
          setPreviewUrl(null);
        } else {
          setMedia(file);
          setPreviewUrl(URL.createObjectURL(file));
          setText("");
          setMode("media");
        }
      };

      video.src = URL.createObjectURL(file);
    } else if (file.type.startsWith("image")) {
      setMedia(file);
      setPreviewUrl(URL.createObjectURL(file));
      setText("");
      setMode("media");
    }
  };

  const handleCreateStory = async () => {
    const media_type =
      mode === "media"
        ? media?.type.startsWith("image")
          ? "image"
          : "video"
        : "text";

    if (media_type === "text" && !text.trim()) {
      throw new Error("Please enter some text");
    }

    if (media_type !== "text" && !media) {
      throw new Error("Please select an image or video");
    }

    const formData = new FormData();
    formData.append("content", text);
    formData.append("media_type", media_type);
    if (media) formData.append("media", media);
    formData.append("background_color", background);

    const token = await getToken();

    const { data } = await api.post("/api/story/create", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (data.success) {
      setShowModal(false);
      fetchStories();
    } else {
      throw new Error(data.message || "Failed to create story");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#13191b] border border-white/10 rounded-3xl p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold font-display">
            Create 24h Story
          </h2>
          <button
            type="button"
            onClick={() => setShowModal(false)}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-white/[0.06] rounded-2xl mb-4">
          <button
            type="button"
            onClick={() => {
              setMode("text");
              setMedia(null);
              setPreviewUrl(null);
            }}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === "text"
                ? "bg-white text-[#18201e] shadow"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <TextIcon className="w-4 h-4" /> Text Story
          </button>

          <label
            className={`flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              mode === "media"
                ? "bg-white text-[#18201e] shadow"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <input
              onChange={handleMediaUpload}
              type="file"
              accept="image/*, video/*"
              className="hidden"
            />
            <Upload className="w-4 h-4" /> Photo / Video
          </label>
        </div>

        <div
          className="rounded-2xl h-80 flex items-center justify-center relative overflow-hidden border border-white/10 shadow-inner"
          style={{
            backgroundColor: mode === "text" ? background : "#0d1112",
          }}
        >
          {mode === "text" && (
            <textarea
              className="bg-transparent text-white placeholder-white/60 w-full h-full p-6 text-xl font-bold text-center resize-none focus:outline-none"
              placeholder="Share a quiet thought..."
              onChange={(e) => setText(e.target.value)}
              value={text}
            />
          )}

          {mode === "media" && previewUrl ? (
            media?.type.startsWith("image") ? (
              <img
                src={previewUrl}
                alt="Story preview"
                className="w-full h-full object-contain"
              />
            ) : (
              <video
                src={previewUrl}
                controls
                className="w-full h-full object-contain"
              />
            )
          ) : (
            mode === "media" && (
              <label className="flex flex-col items-center justify-center gap-2 text-zinc-400 cursor-pointer hover:text-white transition">
                <Upload className="w-8 h-8" />
                <span className="text-xs font-medium">
                  Click to choose photo or video
                </span>
                <input
                  onChange={handleMediaUpload}
                  type="file"
                  accept="image/*, video/*"
                  className="hidden"
                />
              </label>
            )
          )}
        </div>

        {mode === "text" && (
          <div className="flex items-center justify-between mt-4 px-1">
            <span className="text-xs text-zinc-400 font-medium">Canvas</span>
            <div className="flex gap-2">
              {bgColors.map((color) => (
                <button
                  type="button"
                  key={color}
                  onClick={() => setBackground(color)}
                  className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                    background === color
                      ? "ring-2 ring-white scale-110"
                      : "opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Color ${color}`}
                />
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            toast.promise(handleCreateStory(), {
              loading: "Publishing story...",
              success: "Story published!",
              error: (err) => err.message || "Could not publish story",
            })
          }
          className="flex items-center justify-center gap-2 text-[#0d1112] py-3 mt-5 w-full rounded-xl bg-teal-400 hover:bg-teal-300 active:scale-[0.98] transition text-sm font-bold shadow-md cursor-pointer"
        >
          <Sparkle className="w-4 h-4" /> Share Story
        </button>
      </div>
    </div>
  );
};

export default StoryModal;
