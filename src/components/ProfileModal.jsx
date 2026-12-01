import { useState } from "react";
import { Camera, Lock, ShieldCheck, User, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { updateUser } from "../features/user/userSlice";
import { useAuth } from "../context/auth";
import api from "../api/axios";
import toast from "react-hot-toast";
import Avatar from "./Avatar";

const ProfileModal = ({ setShowEdit }) => {
  const dispatch = useDispatch();
  const { getToken } = useAuth();

  const user = useSelector((state) => state.user.value);
  const [modalTab, setModalTab] = useState("profile");

  const [editForm, setEditForm] = useState({
    username: user.username || "",
    bio: user.bio || "",
    location: user.location || "",
    profile_picture: null,
    cover_photo: null,
    full_name: user.full_name || "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const userData = new FormData();
    const {
      full_name,
      username,
      bio,
      location,
      profile_picture,
      cover_photo,
    } = editForm;

    userData.append("username", username);
    userData.append("bio", bio);
    userData.append("location", location);
    userData.append("full_name", full_name);
    if (profile_picture) userData.append("profile", profile_picture);
    if (cover_photo) userData.append("cover", cover_photo);

    const token = await getToken();
    await dispatch(updateUser({ userData, token })).unwrap();
    setShowEdit(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      throw new Error("New passwords do not match");
    }
    if (passwordForm.newPassword.length < 6) {
      throw new Error("New password must be at least 6 characters");
    }

    const token = await getToken();
    const { data } = await api.post(
      "/api/auth/change-password",
      {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (!data.success) {
      throw new Error(data.message || "Could not update password");
    }

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setShowEdit(false);
  };

  return (
    <div
      onClick={() => setShowEdit(false)}
      className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden my-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e4e8e6] dark:border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setModalTab("profile")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                modalTab === "profile"
                  ? "bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112]"
                  : "text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Edit Profile
            </button>
            <button
              type="button"
              onClick={() => setModalTab("security")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                modalTab === "security"
                  ? "bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112]"
                  : "text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Password
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowEdit(false)}
            className="p-2 rounded-full hover:bg-[#f3f5f4] dark:hover:bg-white/10 text-[#5f6d68] dark:text-[#8fa09a] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {modalTab === "profile" ? (
          <form
            className="p-6 space-y-5"
            onSubmit={(e) =>
              toast.promise(handleSaveProfile(e), {
                loading: "Saving profile...",
                success: "Profile updated!",
                error: (err) => err.message || "Update failed",
              })
            }
          >
            <div className="relative">
              <label
                htmlFor="cover_photo"
                className="block relative h-32 rounded-2xl overflow-hidden bg-gradient-to-tr from-teal-600/25 via-emerald-500/20 to-cyan-500/25 cursor-pointer group"
              >
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  id="cover_photo"
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      cover_photo: e.target.files[0],
                    })
                  }
                />
                {(editForm.cover_photo || user.cover_photo) && (
                  <img
                    src={
                      editForm.cover_photo
                        ? URL.createObjectURL(editForm.cover_photo)
                        : user.cover_photo
                    }
                    alt="Cover"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-black/35 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white text-xs font-semibold">
                  <Camera className="w-4 h-4" /> Change Cover
                </div>
              </label>

              <label
                htmlFor="profile_picture"
                className="inline-block relative -mt-10 ml-4 cursor-pointer group"
              >
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  id="profile_picture"
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      profile_picture: e.target.files[0],
                    })
                  }
                />
                <Avatar
                  src={
                    editForm.profile_picture
                      ? URL.createObjectURL(editForm.profile_picture)
                      : user.profile_picture
                  }
                  name={user.full_name}
                  className="w-20 h-20 ring-4 ring-white dark:ring-[#13191b] shadow-lg"
                  textClassName="text-xl"
                />
                <div className="absolute inset-0 bg-black/45 rounded-full opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <Camera className="w-4 h-4 text-white" />
                </div>
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                  placeholder="Your full name"
                  onChange={(e) =>
                    setEditForm({ ...editForm, full_name: e.target.value })
                  }
                  value={editForm.full_name}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                  placeholder="username"
                  onChange={(e) =>
                    setEditForm({ ...editForm, username: e.target.value })
                  }
                  value={editForm.username}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                Bio
              </label>
              <textarea
                rows={3}
                className="w-full px-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white resize-none"
                placeholder="Tell people a bit about yourself..."
                onChange={(e) =>
                  setEditForm({ ...editForm, bio: e.target.value })
                }
                value={editForm.bio}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                Location
              </label>
              <input
                type="text"
                className="w-full px-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                placeholder="City, Country"
                onChange={(e) =>
                  setEditForm({ ...editForm, location: e.target.value })
                }
                value={editForm.location}
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowEdit(false)}
                type="button"
                className="px-4 py-2.5 text-xs font-semibold border border-[#e4e8e6] dark:border-white/10 rounded-xl text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/5 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-[#0d1112] text-white rounded-xl transition cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <form
            className="p-6 space-y-4"
            onSubmit={(e) =>
              toast.promise(handleChangePassword(e), {
                loading: "Updating password...",
                success: "Password updated!",
                error: (err) =>
                  err.response?.data?.message ||
                  err.message ||
                  "Password update failed",
              })
            }
          >
            <div>
              <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                Current Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  placeholder="Minimum 6 characters"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="Repeat new password"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowEdit(false)}
                type="button"
                className="px-4 py-2.5 text-xs font-semibold border border-[#e4e8e6] dark:border-white/10 rounded-xl text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/5 transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:text-[#0d1112] text-white rounded-xl transition cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfileModal;
