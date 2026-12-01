import { BadgeCheck, Heart, MessageCircle, Share2, X } from "lucide-react";
import moment from "moment";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useAuth } from "../context/auth";
import Avatar from "./Avatar";
import api from "../api/axios";
import toast from "react-hot-toast";

const PostCard = ({ post }) => {
  const [likes, setLikes] = useState(post.likes_count || []);
  const [lightboxImage, setLightboxImage] = useState(null);
  const currentUser = useSelector((state) => state.user.value);
  const { getToken } = useAuth();
  const navigate = useNavigate();

  const isLiked = currentUser && likes.includes(currentUser._id);

  if (!post?.user) return null;

  const formattedContent = (post.content || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(
      /(#\w+)/g,
      '<span class="inline-block px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-500/12 text-teal-700 dark:text-teal-300 font-semibold text-[13px]">$1</span>'
    );

  const handleLike = async () => {
    try {
      const { data } = await api.post(
        "/api/post/like",
        { postId: post._id },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );

      if (data.success) {
        setLikes((prev) =>
          prev.includes(currentUser._id)
            ? prev.filter((id) => id !== currentUser._id)
            : [...prev, currentUser._id]
        );
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/profile/${post.user?._id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${post.user?.full_name} on PingUp`,
          text: post.content?.slice(0, 120) || "Check out this post on PingUp",
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Profile link copied to clipboard");
      }
    } catch {
      // User cancelled native share
    }
  };

  const images = post.image_urls || [];

  return (
    <>
      <article className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-5 sm:p-6 space-y-4 w-full shadow-xs hover:border-teal-600/30 dark:hover:border-teal-400/25 transition-all duration-200">
        <div className="flex items-center justify-between gap-3">
          <div
            onClick={() => navigate(`/profile/${post.user?._id}`)}
            className="inline-flex items-center gap-3 cursor-pointer group min-w-0"
          >
            <Avatar
              src={post.user?.profile_picture}
              name={post.user?.full_name || "User"}
              className="w-10 h-10 ring-2 ring-[#e4e8e6] dark:ring-white/10 group-hover:ring-teal-500/40 transition"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-[#18201e] dark:text-[#edf2f0] group-hover:text-teal-700 dark:group-hover:text-teal-400 transition truncate">
                  {post.user?.full_name}
                </span>
                <BadgeCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
              </div>
              <div className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
                @{post.user?.username} · {moment(post.createdAt).fromNow()}
              </div>
            </div>
          </div>
        </div>

        {post.content && (
          <div
            className="text-[#18201e]/90 dark:text-[#edf2f0]/90 text-[15px] leading-relaxed whitespace-pre-line break-words"
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />
        )}

        {images.length > 0 && (
          <div
            className={`grid gap-2 overflow-hidden rounded-xl ${
              images.length === 1 ? "grid-cols-1" : "grid-cols-2"
            }`}
          >
            {images.map((image, index) => (
              <div
                key={index}
                onClick={() => setLightboxImage(image)}
                className={`relative overflow-hidden bg-[#f3f5f4] dark:bg-white/5 cursor-zoom-in group ${
                  images.length === 3 && index === 0 ? "col-span-2" : ""
                }`}
              >
                <img
                  src={image}
                  alt={`Post media ${index + 1}`}
                  className={`w-full object-cover transition-transform duration-300 group-hover:scale-[1.02] ${
                    images.length === 1
                      ? "max-h-[480px] rounded-xl"
                      : "h-56 sm:h-64 rounded-xl"
                  }`}
                />
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-[#e4e8e6]/80 dark:border-white/[0.06] text-[#5f6d68] dark:text-[#8fa09a]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer active:scale-95 ${
                isLiked
                  ? "bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "hover:bg-[#f3f5f4] dark:hover:bg-white/5 hover:text-[#18201e] dark:hover:text-white"
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-transform ${
                  isLiked ? "fill-rose-500 text-rose-500 scale-110" : ""
                }`}
              />
              <span>{likes.length}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(`/messages/${post.user?._id}`)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold hover:bg-[#f3f5f4] dark:hover:bg-white/5 hover:text-[#18201e] dark:hover:text-white transition cursor-pointer"
              title="Message author"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Reply</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold hover:bg-[#f3f5f4] dark:hover:bg-white/5 hover:text-[#18201e] dark:hover:text-white transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>
      </article>

      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxImage}
            alt="Full preview"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
};

export default PostCard;
