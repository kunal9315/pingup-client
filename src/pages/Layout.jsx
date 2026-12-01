import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Compass,
  Feather,
  Home,
  LogOut,
  MessageCircle,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Sun,
  User as UserIcon,
  Users,
} from "lucide-react";
import Loading from "../components/Loading";
import { useDispatch, useSelector } from "react-redux";
import BrandLogo from "../components/BrandLogo";
import Avatar from "../components/Avatar";
import NotificationBell from "../components/NotificationBell";
import { useTheme } from "../context/theme";
import { useAuth } from "../context/auth";
import { fetchUser } from "../features/user/userSlice";

const Layout = () => {
  const { value: user, status, error } = useSelector((state) => state.user);
  const { pendingConnections } = useSelector((state) => state.connections);
  const [collapsed, setCollapsed] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [quickSearch, setQuickSearch] = useState("");

  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { getToken, signOut } = useAuth();

  const navLinks = [
    { to: "/", label: "Feed", Icon: Home },
    { to: "/discover", label: "Discover", Icon: Compass },
    { to: "/connections", label: "Network", Icon: Users },
    { to: "/messages", label: "Messages", Icon: MessageCircle },
    { to: "/profile", label: "Profile", Icon: UserIcon },
  ];

  const mobileTabs = [
    { to: "/", label: "Feed", Icon: Home },
    { to: "/discover", label: "Discover", Icon: Compass },
    { to: "/create-post", label: "Create", Icon: Plus, isCenter: true },
    { to: "/messages", label: "Chat", Icon: MessageCircle },
    { to: "/profile", label: "Profile", Icon: UserIcon },
  ];

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickSearch.trim();
    navigate(q ? `/discover?q=${encodeURIComponent(q)}` : "/discover");
  };

  const handleRetry = async () => {
    const token = await getToken();
    dispatch(fetchUser(token));
  };

  if (!user && status === "failed") {
    return (
      <div className="min-h-screen bg-[#f3f5f4] dark:bg-[#0d1112] text-[#18201e] dark:text-[#edf2f0] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/10 rounded-3xl p-7 shadow-xl space-y-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-extrabold font-display">
            Unable to connect to backend
          </h2>
          <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] leading-relaxed">
            {error ||
              "Make sure the backend server is running and MongoDB is connected."}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </button>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border border-[#e4e8e6] dark:border-white/10 text-[#18201e] dark:text-[#edf2f0] hover:bg-[#f3f5f4] dark:hover:bg-white/5 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return user ? (
    <div className="h-screen w-screen overflow-hidden flex bg-[#f3f5f4] dark:bg-[#0d1112] text-[#18201e] dark:text-[#edf2f0]">
      {/* Left Workspace Navigation Rail (Collapsible) */}
      <aside
        className={`hidden md:flex flex-col justify-between shrink-0 h-full bg-white/90 dark:bg-[#13191b]/95 border-r border-[#e4e8e6] dark:border-white/[0.07] transition-all duration-200 ${
          collapsed ? "w-20" : "w-60 xl:w-64"
        }`}
      >
        <div>
          {/* Brand + Collapse Button */}
          <div
            className={`h-14 flex items-center border-b border-[#e4e8e6] dark:border-white/[0.07] ${
              collapsed ? "justify-center px-2" : "justify-between px-4"
            }`}
          >
            {!collapsed && (
              <BrandLogo size="sm" onClick={() => navigate("/")} />
            )}
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="p-2 rounded-xl text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/[0.06] hover:text-[#18201e] dark:hover:text-white transition cursor-pointer"
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4.5 h-4.5" />
              ) : (
                <PanelLeftClose className="w-4.5 h-4.5" />
              )}
            </button>
          </div>

          {/* Nav Links */}
          <nav className="p-3 space-y-1">
            {navLinks.map((item) => {
              const NavIcon = item.Icon;
              const badgeCount =
                item.to === "/connections"
                  ? pendingConnections?.length || 0
                  : 0;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `relative flex items-center ${
                      collapsed ? "justify-center px-2" : "justify-between px-3.5"
                    } py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? "bg-teal-50 dark:bg-teal-500/12 text-teal-800 dark:text-teal-300 font-semibold"
                        : "text-[#5f6d68] dark:text-[#8fa09a] hover:bg-[#f3f5f4] dark:hover:bg-white/[0.05] hover:text-[#18201e] dark:hover:text-[#edf2f0]"
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <NavIcon className="w-[18px] h-[18px] shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </div>

                  {!collapsed && badgeCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112]">
                      {badgeCount}
                    </span>
                  )}

                  {collapsed && badgeCount > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-teal-600 dark:bg-teal-400" />
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Create Post CTA */}
          <div className="px-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/create-post")}
              title={collapsed ? "Create Post" : undefined}
              className={`w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-[#0d1112] text-sm font-semibold shadow-sm transition active:scale-[0.98] cursor-pointer`}
            >
              <Feather className="w-4 h-4 shrink-0" />
              {!collapsed && <span>Create Post</span>}
            </button>
          </div>
        </div>

        {/* Bottom Identity & Sign Out */}
        <div className="p-3 border-t border-[#e4e8e6] dark:border-white/[0.07] space-y-2">
          <div
            className={`flex items-center ${
              collapsed ? "justify-center p-1.5" : "justify-between p-2"
            } rounded-2xl bg-[#f3f5f4] dark:bg-white/[0.04]`}
          >
            <div
              onClick={() => navigate("/profile")}
              className={`flex items-center gap-2.5 min-w-0 cursor-pointer ${
                collapsed ? "" : "flex-1"
              }`}
            >
              <Avatar
                src={user.profile_picture}
                name={user.full_name}
                className="w-8 h-8 ring-2 ring-teal-600/20"
                textClassName="text-[11px]"
              />
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] truncate">
                    {user.full_name}
                  </p>
                  <p className="font-mono-meta text-[10px] text-[#5f6d68] dark:text-[#8fa09a] truncate">
                    @{user.username}
                  </p>
                </div>
              )}
            </div>

            {!collapsed && !confirmLogout && (
              <button
                type="button"
                onClick={() => setConfirmLogout(true)}
                title="Sign out"
                className="p-1.5 rounded-lg text-[#5f6d68] dark:text-[#8fa09a] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>

          {!collapsed && confirmLogout && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => signOut()}
                className="flex-1 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
              >
                Confirm Sign Out
              </button>
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="px-2.5 py-1.5 rounded-lg bg-[#e4e8e6] dark:bg-white/10 text-[11px] font-medium cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Full-Width Content Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Slim Global Top Bar */}
        <header className="h-14 shrink-0 border-b border-[#e4e8e6] dark:border-white/[0.07] bg-white/80 dark:bg-[#13191b]/85 backdrop-blur-xl px-4 lg:px-6 flex items-center justify-between gap-4 z-20">
          {/* Mobile Brand */}
          <div className="md:hidden">
            <BrandLogo size="sm" onClick={() => navigate("/")} />
          </div>

          {/* Desktop Global Quick Search */}
          <form
            onSubmit={handleQuickSearch}
            className="hidden md:flex items-center flex-1 max-w-md relative"
          >
            <Search className="w-4 h-4 text-[#5f6d68] dark:text-[#8fa09a] absolute left-3.5" />
            <input
              type="text"
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder="Search people, @handles, or locations..."
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-[#f3f5f4] dark:bg-white/[0.05] border border-transparent focus:border-teal-600/50 dark:focus:border-teal-400/50 outline-none text-[#18201e] dark:text-[#edf2f0] placeholder-[#5f6d68] dark:placeholder-[#8fa09a] transition"
            />
          </form>

          {/* Right Quick Utilities */}
          <div className="flex items-center gap-2">
            <NotificationBell />

            <NavLink
              to="/connections"
              className="md:hidden relative p-2 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.06] text-[#5f6d68] dark:text-[#8fa09a]"
              aria-label="Network"
            >
              <Users className="w-4 h-4" />
              {pendingConnections?.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-teal-700 text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingConnections.length}
                </span>
              )}
            </NavLink>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.06] hover:bg-[#e4e8e6] dark:hover:bg-white/10 text-xs font-medium text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white transition cursor-pointer"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-teal-700" />
                  <span className="hidden sm:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate("/create-post")}
              className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-[#0d1112] text-xs font-semibold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Post
            </button>

            <button
              type="button"
              onClick={() => signOut()}
              className="md:hidden p-2 rounded-xl bg-[#f3f5f4] dark:bg-white/[0.06] text-[#5f6d68] dark:text-[#8fa09a] hover:text-rose-600 cursor-pointer"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Full-Viewport Page Area */}
        <main className="flex-1 min-h-0 overflow-y-auto max-md:pb-20">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#13191b]/95 backdrop-blur-xl border-t border-[#e4e8e6] dark:border-white/[0.07] px-2 py-1.5 flex items-center justify-around">
        {mobileTabs.map((tab) => {
          const TabIcon = tab.Icon;
          const { to, label, isCenter } = tab;
          return isCenter ? (
            <NavLink
              key={to}
              to={to}
              className="flex items-center justify-center w-11 h-11 -mt-4 rounded-2xl bg-teal-700 dark:bg-teal-500 text-white dark:text-[#0d1112] shadow-lg shadow-teal-700/25 active:scale-95 transition"
              aria-label={label}
            >
              <TabIcon className="w-5 h-5" />
            </NavLink>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-semibold transition ${
                  isActive
                    ? "text-teal-700 dark:text-teal-400"
                    : "text-[#5f6d68] dark:text-[#8fa09a]"
                }`
              }
            >
              <TabIcon className="w-4.5 h-4.5" />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  ) : (
    <Loading label="Preparing your workspace..." />
  );
};

export default Layout;
