import { useState } from "react";
import {
  Check,
  Image,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useAuth } from "../context/auth";
import Avatar from "../components/Avatar";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

const SAMPLE_PROMPTS = [
  "Misty Nordic pine forest at dawn, soft serene light",
  "Minimalist ceramic studio with warm morning shadows",
  "Calm architectural workspace overlooking ocean horizon",
];

const CreatePost = () => {
  const navigate = useNavigate();

  const [content, setContent] = useState("");
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiImage, setAiImage] = useState(null);
  const [generating, setGenerating] = useState(false);

  const user = useSelector((state) => state.user.value);
  const { getToken } = useAuth();

  const handleSubmit = async () => {
    if (!images.length && !aiImage && !content.trim()) {
      throw new Error("Please add at least one image or text");
    }

    setLoading(true);

    const postType =
      (images.length || aiImage) && content.trim()
        ? "text_with_image"
        : images.length || aiImage
        ? "image"
        : "text";

    try {
      const formData = new FormData();
      formData.append("content", content);
      formData.append("post_type", postType);
      images.forEach((image) => formData.append("images", image));
      if (aiImage) {
        formData.append("image_urls", aiImage);
      }

      const { data } = await api.post("/api/post/add", formData, {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      if (data.success) {
        navigate("/");
      } else {
        throw new Error(data.message || "Failed to create post");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) {
      return toast.error("Please enter a prompt");
    }

    setGenerating(true);

    try {
      const token = await getToken();
      const { data } = await api.post(
        "/api/ai/generate-image",
        { prompt: aiPrompt },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (data.success) {
        setAiImage(data.imageUrl);
        toast.success("Image generated!");
      } else {
        toast.error(data.message || "Failed to generate image");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to generate image"
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
          Post Studio
        </h1>
        <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] mt-1">
          Write your post on the left and craft custom AI visuals side-by-side.
        </p>
      </div>

      {/* Full-Width 2-Column Studio Grid */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: Main Post Composer */}
        <div className="lg:col-span-7 bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar
                src={user.profile_picture}
                name={user.full_name}
                className="w-11 h-11 ring-2 ring-teal-500/20"
              />
              <div>
                <h2 className="text-sm font-bold text-[#18201e] dark:text-white">
                  {user.full_name}
                </h2>
                <p className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a]">
                  @{user.username}
                </p>
              </div>
            </div>

            <span className="font-mono-meta text-[11px] font-medium text-[#5f6d68] dark:text-[#8fa09a]">
              {content.length} chars
            </span>
          </div>

          <textarea
            rows={6}
            className="w-full resize-none bg-transparent text-base text-[#18201e] dark:text-[#edf2f0] placeholder-[#5f6d68]/70 dark:placeholder-[#8fa09a]/60 outline-none leading-relaxed"
            placeholder="What's on your mind? Use #hashtags to group topics..."
            onChange={(e) => setContent(e.target.value)}
            value={content}
          />

          {(images.length > 0 || aiImage) && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((image, i) => (
                <div
                  key={i}
                  className="relative group rounded-xl overflow-hidden border border-[#e4e8e6] dark:border-white/10 aspect-square bg-[#f3f5f4] dark:bg-white/5"
                >
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Upload ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImages(images.filter((_, index) => index !== i))
                    }
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/65 text-white hover:bg-black transition cursor-pointer"
                    aria-label="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {aiImage && (
                <div className="relative group rounded-xl overflow-hidden border-2 border-teal-500/40 aspect-square bg-[#f3f5f4] dark:bg-white/5">
                  <img
                    src={aiImage}
                    alt="AI Generated"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-700 text-white">
                    AI
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAiImage(null);
                      setAiPrompt("");
                    }}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/65 text-white hover:bg-black transition cursor-pointer"
                    aria-label="Remove AI image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#e4e8e6]/80 dark:border-white/[0.06]">
            <label
              htmlFor="images"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 transition cursor-pointer"
            >
              <Image className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Add Photos
            </label>

            <input
              type="file"
              id="images"
              accept="image/*"
              hidden
              multiple
              onChange={(e) => setImages([...images, ...e.target.files])}
            />

            <button
              type="button"
              disabled={loading || generating}
              onClick={() =>
                toast.promise(handleSubmit(), {
                  loading: "Publishing post...",
                  success: "Post published!",
                  error: (err) => err.message || "Could not publish post",
                })
              }
              className="inline-flex items-center gap-2 text-sm bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 active:scale-[0.98] transition text-white dark:text-[#0d1112] font-bold px-6 py-2.5 rounded-xl cursor-pointer shadow-sm disabled:opacity-50 disabled:pointer-events-none"
            >
              <Send className="w-4 h-4" />
              Publish Post
            </button>
          </div>
        </div>

        {/* Right: Dedicated AI Visual Lab */}
        <div className="lg:col-span-5 bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#18201e] dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              AI Image Studio
            </h3>
            {aiImage && (
              <span className="text-[11px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-500/15 px-2.5 py-0.5 rounded-full">
                Attached
              </span>
            )}
          </div>

          <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] leading-relaxed">
            Describe any scene or concept to generate an image directly for your
            post.
          </p>

          {!aiImage ? (
            <div className="space-y-3">
              <textarea
                className="w-full resize-none p-3.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-[#edf2f0] placeholder-[#5f6d68]"
                rows={4}
                placeholder="Describe the artwork you want to create..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                disabled={generating}
              />

              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => setAiPrompt(sample)}
                    className="text-[11px] px-2.5 py-1 rounded-full bg-[#f3f5f4] dark:bg-white/[0.05] border border-[#e4e8e6] dark:border-white/10 text-[#5f6d68] dark:text-[#8fa09a] hover:border-teal-500/50 transition cursor-pointer"
                  >
                    {sample.slice(0, 32)}...
                  </button>
                ))}
              </div>

              <button
                type="button"
                disabled={generating || !aiPrompt.trim()}
                onClick={handleAiGenerate}
                className="w-full flex items-center justify-center gap-2 text-sm bg-[#18201e] dark:bg-white text-white dark:text-[#0d1112] hover:opacity-90 disabled:opacity-50 transition font-bold py-2.5 rounded-xl cursor-pointer"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating artwork...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Image
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-[#e4e8e6] dark:border-white/10 bg-[#f3f5f4] dark:bg-black/30">
                <img
                  src={aiImage}
                  alt="AI Generated Preview"
                  className="w-full max-h-72 object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  disabled={generating}
                  onClick={handleAiGenerate}
                  className="flex items-center justify-center gap-1.5 text-xs bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-[#18201e] dark:text-white font-semibold py-2 rounded-xl transition cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      generating ? "animate-spin" : ""
                    }`}
                  />
                  Retry
                </button>

                <button
                  type="button"
                  onClick={() => setAiImage(null)}
                  className="text-xs bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-[#5f6d68] dark:text-[#8fa09a] font-semibold py-2 rounded-xl transition cursor-pointer"
                >
                  Discard
                </button>

                <div className="flex items-center justify-center gap-1 text-xs bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 font-semibold py-2 rounded-xl">
                  <Check className="w-3.5 h-3.5" />
                  Ready
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
