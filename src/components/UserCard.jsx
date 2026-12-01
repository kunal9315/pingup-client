import { useAuth } from "../context/auth";
import Avatar from "./Avatar";
import { Check, MapPin, MessageCircle, Plus, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import { fetchUser } from "../features/user/userSlice";

const UserCard = ({ user }) => {
  const currentUser = useSelector((state) => state.user.value);
  const { getToken } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isFollowing = currentUser?.following?.includes(user._id);
  const isConnected = currentUser?.connections?.includes(user._id);

  const handleFollow = async () => {
    try {
      const { data } = await api.post(
        "/api/user/follow",
        { id: user._id },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
        dispatch(fetchUser(await getToken()));
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleConnectionRequest = async () => {
    if (isConnected) {
      return navigate("/messages/" + user._id);
    }

    try {
      const { data } = await api.post(
        "/api/user/connect",
        { id: user._id },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <div className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:border-teal-600/35 transition-all duration-200">
      <div>
        <div className="h-16 bg-gradient-to-r from-teal-500/20 via-emerald-500/15 to-cyan-500/20" />

        <div className="px-5 pb-4 -mt-8 text-center">
          <Avatar
            src={user.profile_picture}
            name={user.full_name}
            onClick={() => navigate(`/profile/${user._id}`)}
            className="w-16 h-16 ring-4 ring-white dark:ring-[#13191b] shadow-sm mx-auto cursor-pointer hover:scale-105 transition-transform"
            textClassName="text-lg"
          />

          <p
            onClick={() => navigate(`/profile/${user._id}`)}
            className="mt-3 font-bold text-sm text-[#18201e] dark:text-white cursor-pointer hover:text-teal-700 dark:hover:text-teal-400 transition truncate"
          >
            {user.full_name}
          </p>

          {user.username && (
            <p className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
              @{user.username}
            </p>
          )}

          {user.bio && (
            <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] mt-2.5 line-clamp-2 leading-relaxed">
              {user.bio}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2 mt-3.5 text-[11px] font-medium text-[#5f6d68] dark:text-[#8fa09a]">
            {user.location && (
              <span className="inline-flex items-center gap-1 bg-[#f3f5f4] dark:bg-white/[0.05] rounded-full px-2.5 py-1">
                <MapPin className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                {user.location}
              </span>
            )}
            <span className="inline-flex items-center gap-1 bg-[#f3f5f4] dark:bg-white/[0.05] rounded-full px-2.5 py-1">
              <span className="font-bold text-[#18201e] dark:text-white">
                {user.followers?.length || 0}
              </span>
              Followers
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 flex gap-2">
        <button
          type="button"
          onClick={handleFollow}
          disabled={isFollowing}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex justify-center items-center gap-1.5 transition cursor-pointer active:scale-95 ${
            isFollowing
              ? "bg-[#f3f5f4] dark:bg-white/[0.06] text-[#5f6d68] dark:text-[#8fa09a] cursor-default"
              : "bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-[#0d1112]"
          }`}
        >
          {isFollowing ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Following
            </>
          ) : (
            <>
              <UserPlus className="w-3.5 h-3.5" />
              Follow
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleConnectionRequest}
          title={isConnected ? "Message" : "Send connection request"}
          className="flex items-center justify-center w-11 rounded-xl border border-[#e4e8e6] dark:border-white/10 bg-white dark:bg-white/[0.03] hover:bg-[#f3f5f4] dark:hover:bg-white/10 text-[#5f6d68] dark:text-[#8fa09a] cursor-pointer active:scale-95 transition"
        >
          {isConnected ? (
            <MessageCircle className="w-4 h-4 text-teal-700 dark:text-teal-400" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

export default UserCard;
