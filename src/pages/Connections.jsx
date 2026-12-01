import { useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  UserCheck,
  UserRoundPen,
  MessageSquare,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { useAuth } from "../context/auth";
import Avatar from "../components/Avatar";
import { fetchConnections } from "../features/connections/connectionsSlice";
import api from "../api/axios";
import toast from "react-hot-toast";

const Connections = () => {
  const [currentTab, setCurrentTab] = useState("Followers");

  const navigate = useNavigate();
  const { getToken } = useAuth();
  const dispatch = useDispatch();

  const { connections, pendingConnections, followers, following } = useSelector(
    (state) => state.connections
  );

  const dataArray = [
    { label: "Followers", value: followers, icon: Users },
    { label: "Following", value: following, icon: UserCheck },
    { label: "Pending", value: pendingConnections, icon: UserRoundPen },
    { label: "Connections", value: connections, icon: UserPlus },
  ];

  const handleUnfollow = async (userId) => {
    try {
      const { data } = await api.post(
        "/api/user/unfollow",
        { id: userId },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
        dispatch(fetchConnections(await getToken()));
      } else {
        toast(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const acceptConnection = async (userId) => {
    try {
      const { data } = await api.post(
        "/api/user/accept",
        { id: userId },
        {
          headers: { Authorization: `Bearer ${await getToken()}` },
        }
      );

      if (data.success) {
        toast.success(data.message);
        dispatch(fetchConnections(await getToken()));
      } else {
        toast(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    getToken().then((token) => {
      dispatch(fetchConnections(token));
    });
  }, [dispatch, getToken]);

  const activeItems =
    dataArray.find((item) => item.label === currentTab)?.value || [];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
          Network
        </h1>
        <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] mt-1">
          Manage your followers, pending requests, and close circle.
        </p>
      </div>

      {/* Full-Width KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {dataArray.map((item) => {
          const active = currentTab === item.label;
          return (
            <button
              type="button"
              key={item.label}
              onClick={() => setCurrentTab(item.label)}
              className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                active
                  ? "bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112] border-transparent shadow-md"
                  : "bg-white dark:bg-[#13191b] border-[#e4e8e6] dark:border-white/[0.07] hover:border-teal-600/40"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <item.icon
                  className={`w-4 h-4 ${
                    active
                      ? "text-white/90 dark:text-[#0d1112]"
                      : "text-teal-700 dark:text-teal-400"
                  }`}
                />
                <span
                  className={`font-mono-meta text-[11px] font-medium ${
                    active
                      ? "text-white/85 dark:text-[#0d1112]/80"
                      : "text-[#5f6d68] dark:text-[#8fa09a]"
                  }`}
                >
                  {item.label}
                </span>
              </div>
              <p className="text-2xl font-extrabold font-display">
                {item.value.length}
              </p>
            </button>
          );
        })}
      </div>

      {/* Segmented Tabs */}
      <div className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-2xl bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] shadow-xs">
        {dataArray.map((tab) => (
          <button
            type="button"
            onClick={() => setCurrentTab(tab.label)}
            key={tab.label}
            className={`cursor-pointer flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all ${
              currentTab === tab.label
                ? "bg-teal-50 dark:bg-teal-500/15 text-teal-800 dark:text-teal-300 font-bold"
                : "text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
            <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#f3f5f4] dark:bg-white/[0.07] text-[#18201e] dark:text-[#edf2f0]">
              {tab.value.length}
            </span>
          </button>
        ))}
      </div>

      {/* Responsive Full-Width Grid */}
      {activeItems.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {activeItems.map((user) => (
            <div
              key={user._id}
              className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs hover:border-teal-600/35 transition"
            >
              <div className="flex items-start gap-3.5">
                <Avatar
                  src={user.profile_picture}
                  name={user.full_name}
                  className="w-12 h-12 ring-2 ring-[#e4e8e6] dark:ring-white/10 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-[#18201e] dark:text-white truncate">
                    {user.full_name}
                  </p>
                  <p className="font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
                    @{user.username}
                  </p>
                  {user.bio && (
                    <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] mt-1.5 line-clamp-2">
                      {user.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/profile/${user._id}`)}
                  className="flex-1 py-2 px-3 text-xs font-semibold rounded-xl bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-[#18201e] dark:text-white active:scale-95 transition cursor-pointer"
                >
                  View Profile
                </button>

                {currentTab === "Following" && (
                  <button
                    type="button"
                    onClick={() => handleUnfollow(user._id)}
                    className="py-2 px-3 text-xs font-semibold rounded-xl border border-[#e4e8e6] dark:border-white/10 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-[#5f6d68] hover:text-rose-600 active:scale-95 transition cursor-pointer"
                  >
                    Unfollow
                  </button>
                )}

                {currentTab === "Pending" && (
                  <button
                    type="button"
                    onClick={() => acceptConnection(user._id)}
                    className="py-2 px-3 text-xs font-semibold rounded-xl bg-teal-700 hover:bg-teal-800 text-white active:scale-95 transition cursor-pointer"
                  >
                    Accept
                  </button>
                )}

                {currentTab === "Connections" && (
                  <button
                    type="button"
                    onClick={() => navigate(`/messages/${user._id}`)}
                    className="py-2 px-3 text-xs font-semibold rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-[#0d1112] text-white active:scale-95 transition cursor-pointer inline-flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Chat
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-12 text-center space-y-2">
          <p className="text-sm font-bold text-[#18201e] dark:text-white">
            Nothing in {currentTab} yet
          </p>
          <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a]">
            Explore Discover to meet people and grow your network.
          </p>
        </div>
      )}
    </div>
  );
};

export default Connections;
