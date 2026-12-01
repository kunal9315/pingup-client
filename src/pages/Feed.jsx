import { useCallback, useEffect, useState } from "react";
import { assets } from "../assets/assets";
import Loading from "../components/Loading";
import StoriesBar from "../components/StoriesBar";
import PostCard from "../components/PostCard";
import RecentMessages from "../components/RecentMessages";
import { useAuth } from "../context/auth";
import Avatar from "../components/Avatar";
import api from "../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeCheck,
  Compass,
  Image,
  Sparkles,
} from "lucide-react";

const Feed = () => {
  const [feeds, setFeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();
  const currentUser = useSelector((state) => state.user.value);
  const { connections } = useSelector((state) => state.connections);
  const navigate = useNavigate();

  const fetchFeeds = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/api/post/feed", {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });

      if (data.success) {
        setFeeds(data.posts);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFeeds();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchFeeds]);

  return !loading ? (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="w-full flex flex-col lg:flex-row items-start gap-6">
        {/* Main Fluid Feed Workspace */}
        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Stories Strip */}
          <StoriesBar />

          {/* Quick Composer Bar */}
          {currentUser && (
            <div className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-4 shadow-xs">
              <div className="flex items-center gap-3">
                <Avatar
                  src={currentUser.profile_picture}
                  name={currentUser.full_name}
                  className="w-10 h-10 shrink-0 ring-2 ring-teal-500/15"
                />
                <button
                  type="button"
                  onClick={() => navigate("/create-post")}
                  className="flex-1 text-left px-4 py-2.5 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.04] hover:bg-[#e8eeec] dark:hover:bg-white/[0.08] text-sm text-[#5f6d68] dark:text-[#8fa09a] transition cursor-pointer"
                >
                  Share a calm update, {currentUser.full_name?.split(" ")[0]}...
                </button>
              </div>

              <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#e4e8e6]/80 dark:border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate("/create-post")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/5 hover:text-[#18201e] dark:hover:text-white transition cursor-pointer"
                  >
                    <Image className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Photo
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate("/create-post")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-500/10 hover:bg-teal-100 dark:hover:bg-teal-500/20 transition cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    AI Studio
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/create-post")}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-[#0d1112] transition cursor-pointer"
                >
                  Compose
                </button>
              </div>
            </div>
          )}

          {/* Posts Stream */}
          {feeds.length > 0 ? (
            <div className="space-y-4">
              {feeds.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 flex items-center justify-center mx-auto">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
                Your timeline is open
              </h3>
              <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] max-w-sm mx-auto">
                Connect with creators in Discover or publish your first post to
                fill your feed.
              </p>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/discover")}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-[#0d1112] text-white transition cursor-pointer"
                >
                  Discover People
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/create-post")}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-[#e4e8e6] dark:border-white/10 text-[#18201e] dark:text-[#edf2f0] hover:bg-[#f3f5f4] dark:hover:bg-white/5 transition cursor-pointer"
                >
                  Create Post
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sticky Workspace Panel */}
        <aside className="w-full lg:w-80 xl:w-88 shrink-0 lg:sticky lg:top-6 space-y-5">
          {/* Quick Profile Snapshot */}
          {currentUser && (
            <div className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-4 shadow-xs space-y-4">
              <div
                onClick={() => navigate("/profile")}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <Avatar
                  src={currentUser.profile_picture}
                  name={currentUser.full_name}
                  className="w-11 h-11 ring-2 ring-teal-500/20"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <p className="text-sm font-bold text-[#18201e] dark:text-[#edf2f0] truncate group-hover:text-teal-700 dark:group-hover:text-teal-400 transition">
                      {currentUser.full_name}
                    </p>
                    <BadgeCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  </div>
                  <p className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
                    @{currentUser.username}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#e4e8e6]/80 dark:border-white/[0.06] text-center">
                <div className="p-2 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.03]">
                  <p className="text-sm font-extrabold font-display text-[#18201e] dark:text-white">
                    {currentUser.followers?.length || 0}
                  </p>
                  <p className="text-[10px] text-[#5f6d68] dark:text-[#8fa09a]">
                    Followers
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.03]">
                  <p className="text-sm font-extrabold font-display text-[#18201e] dark:text-white">
                    {currentUser.following?.length || 0}
                  </p>
                  <p className="text-[10px] text-[#5f6d68] dark:text-[#8fa09a]">
                    Following
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.03]">
                  <p className="text-sm font-extrabold font-display text-[#18201e] dark:text-white">
                    {connections?.length || 0}
                  </p>
                  <p className="text-[10px] text-[#5f6d68] dark:text-[#8fa09a]">
                    Circle
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recent Messages Widget */}
          <RecentMessages />

          {/* Calm Partner Card */}
          <div className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono-meta text-[10px] font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                Featured Partner
              </span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#5f6d68]" />
            </div>
            <img
              src={assets.sponsored_img}
              alt="Sponsored"
              className="w-full h-36 object-cover rounded-xl"
            />
            <div>
              <p className="text-sm font-bold text-[#18201e] dark:text-[#edf2f0]">
                Email marketing, simplified
              </p>
              <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] mt-1 leading-relaxed">
                Calm automation tools for indie makers and product studios.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  ) : (
    <Loading height="75vh" label="Loading your feed..." />
  );
};

export default Feed;
