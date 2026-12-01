import { Fragment, useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import UserProfileInfo from "../components/UserProfileInfo";
import PostCard from "../components/PostCard";
import moment from "moment";
import ProfileModal from "../components/ProfileModal";
import { useAuth } from "../context/auth";
import api from "../api/axios";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { Heart, Image as ImageIcon, LayoutGrid } from "lucide-react";

const Profile = () => {
  const currentUser = useSelector((state) => state.user.value);

  const { getToken } = useAuth();
  const { profileId } = useParams();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState("posts");
  const [showEdit, setShowEdit] = useState(false);

  const fetchUser = useCallback(
    async (targetProfileId) => {
      const token = await getToken();

      try {
        const { data } = await api.post(
          `/api/user/profiles`,
          { profileId: targetProfileId },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (data.success) {
          setUser(data.profile);
          setPosts(data.posts);
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error.message);
      }
    },
    [getToken]
  );

  useEffect(() => {
    const targetId = profileId || currentUser?._id;
    if (!targetId) return;
    const timer = setTimeout(() => {
      fetchUser(targetId);
    }, 0);
    return () => clearTimeout(timer);
  }, [profileId, currentUser, fetchUser]);

  if (!user) {
    return <Loading height="80vh" label="Loading profile..." />;
  }

  const mediaPosts = posts.filter((post) => post.image_urls?.length > 0);
  const likedPosts = posts.filter((post) =>
    post.likes_count?.includes(user._id)
  );

  const tabs = [
    { id: "posts", label: "Posts", Icon: LayoutGrid },
    { id: "media", label: "Media", Icon: ImageIcon },
    { id: "likes", label: "Likes", Icon: Heart },
  ];

  return (
    <div className="w-full pb-10">
      {/* Full-Bleed Cover Banner */}
      <div className="h-44 sm:h-60 w-full relative bg-gradient-to-tr from-teal-700/25 via-emerald-600/20 to-cyan-600/25 dark:from-teal-900/40 dark:via-emerald-900/30 dark:to-cyan-900/30 border-b border-[#e4e8e6] dark:border-white/[0.07]">
        {user.cover_photo && (
          <img
            src={user.cover_photo}
            alt="cover-photo"
            className="w-full h-full object-cover"
          />
        )}
      </div>

      {/* Full-Width 2-Column Workspace */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Profile Identity Card */}
          <div className="lg:col-span-4 lg:sticky lg:top-6 -mt-14 sm:-mt-16">
            <UserProfileInfo
              user={user}
              posts={posts}
              profileId={profileId}
              setShowEdit={setShowEdit}
            />
          </div>

          {/* Right Wide Posts / Media / Likes Area */}
          <div className="lg:col-span-8 pt-4 lg:pt-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="inline-flex bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-1 shadow-xs gap-1">
                {tabs.map((tab) => {
                  const TabIcon = tab.Icon;
                  return (
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      key={tab.id}
                      className={`flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                        activeTab === tab.id
                          ? "bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112]"
                          : "text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
                      }`}
                    >
                      <TabIcon className="w-3.5 h-3.5" />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {activeTab === "posts" && (
              <div className="space-y-4">
                {posts.length > 0 ? (
                  posts.map((post) => <PostCard key={post._id} post={post} />)
                ) : (
                  <div className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-12 text-center text-sm text-[#5f6d68] dark:text-[#8fa09a]">
                    No posts shared yet.
                  </div>
                )}
              </div>
            )}

            {activeTab === "media" &&
              (mediaPosts.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                  {mediaPosts.map((post) => (
                    <Fragment key={post._id}>
                      {post.image_urls.map((image, index) => (
                        <Link
                          target="_blank"
                          to={image}
                          key={`${post._id}-${index}`}
                          className="relative group rounded-2xl overflow-hidden aspect-square bg-[#f3f5f4] dark:bg-white/5 border border-[#e4e8e6] dark:border-white/10"
                        >
                          <img
                            src={image}
                            alt="media"
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end p-2.5">
                            <p className="font-mono-meta text-[10px] font-medium text-white">
                              {moment(post.createdAt).fromNow()}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </Fragment>
                  ))}
                </div>
              ) : (
                <div className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-12 text-center text-sm text-[#5f6d68] dark:text-[#8fa09a]">
                  No media uploads yet.
                </div>
              ))}

            {activeTab === "likes" && (
              <div className="space-y-4">
                {likedPosts.length > 0 ? (
                  likedPosts.map((post) => (
                    <PostCard key={post._id} post={post} />
                  ))
                ) : (
                  <div className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-12 text-center text-sm text-[#5f6d68] dark:text-[#8fa09a]">
                    No liked posts yet.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showEdit && <ProfileModal setShowEdit={setShowEdit} />}
    </div>
  );
};

export default Profile;
