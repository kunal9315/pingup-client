import { BadgeCheck, Calendar, MapPin, PenBox } from "lucide-react";
import moment from "moment";
import Avatar from "./Avatar";

const UserProfileInfo = ({ user, posts, profileId, setShowEdit }) => {
  return (
    <div className="bg-white dark:bg-[#13191b] rounded-2xl border border-[#e4e8e6] dark:border-white/[0.07] p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-end justify-between gap-3">
        <Avatar
          src={user.profile_picture}
          name={user.full_name}
          className="w-24 h-24 sm:w-28 sm:h-28 ring-4 ring-white dark:ring-[#13191b] shadow-lg"
          textClassName="text-2xl"
        />

        {!profileId && (
          <button
            type="button"
            onClick={() => setShowEdit(true)}
            className="inline-flex items-center gap-1.5 border border-[#e4e8e6] dark:border-white/10 bg-[#f3f5f4] dark:bg-white/[0.05] hover:bg-[#e4e8e6] dark:hover:bg-white/10 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] transition cursor-pointer"
          >
            <PenBox className="w-3.5 h-3.5" />
            Edit Profile
          </button>
        )}
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-extrabold font-display text-[#18201e] dark:text-white">
            {user.full_name}
          </h1>
          <BadgeCheck className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
        </div>
        <p className="font-mono-meta text-xs text-[#5f6d68] dark:text-[#8fa09a] mt-0.5">
          {user.username ? `@${user.username}` : "Add a username"}
        </p>
      </div>

      {user.bio && (
        <p className="text-[#18201e]/85 dark:text-[#edf2f0]/85 text-sm leading-relaxed whitespace-pre-line">
          {user.bio}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5f6d68] dark:text-[#8fa09a]">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f3f5f4] dark:bg-white/[0.05]">
          <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          {user.location ? user.location : "Add location"}
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f3f5f4] dark:bg-white/[0.05]">
          <Calendar className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          Joined{" "}
          <span className="font-semibold text-[#18201e] dark:text-[#edf2f0]">
            {moment(user.createdAt).fromNow()}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#e4e8e6]/80 dark:border-white/[0.06] text-center">
        <div className="p-2.5 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.03]">
          <p className="text-base font-extrabold font-display text-[#18201e] dark:text-white">
            {posts.length}
          </p>
          <p className="text-[11px] text-[#5f6d68] dark:text-[#8fa09a]">
            Posts
          </p>
        </div>

        <div className="p-2.5 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.03]">
          <p className="text-base font-extrabold font-display text-[#18201e] dark:text-white">
            {user.followers?.length || 0}
          </p>
          <p className="text-[11px] text-[#5f6d68] dark:text-[#8fa09a]">
            Followers
          </p>
        </div>

        <div className="p-2.5 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.03]">
          <p className="text-base font-extrabold font-display text-[#18201e] dark:text-white">
            {user.following?.length || 0}
          </p>
          <p className="text-[11px] text-[#5f6d68] dark:text-[#8fa09a]">
            Following
          </p>
        </div>
      </div>
    </div>
  );
};

export default UserProfileInfo;
