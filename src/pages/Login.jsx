import { useState } from "react";
import {
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sparkles,
  Star,
  Sun,
  User,
  Zap,
} from "lucide-react";
import { assets } from "../assets/assets";
import BrandLogo from "../components/BrandLogo";
import { useTheme } from "../context/theme";
import { useAuth } from "../context/auth";
import toast from "react-hot-toast";

const Login = () => {
  const { theme, toggleTheme } = useTheme();
  const { login, register } = useAuth();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    email: "",
    identifier: "",
    password: "",
    confirmPassword: "",
  });

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setErrorMsg("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (mode === "register" && form.password !== form.confirmPassword) {
      setErrorMsg("Passwords do not match");
      return;
    }

    setSubmitting(true);

    try {
      if (mode === "login") {
        await login({
          identifier: form.identifier,
          password: form.password,
        });
        toast.success("Welcome back!");
      } else {
        await register({
          full_name: form.full_name,
          username: form.username,
          email: form.email,
          password: form.password,
          confirmPassword: form.confirmPassword,
        });
        toast.success("Account created! Welcome to PingUp.");
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.message ||
        "Authentication failed";
      setErrorMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const passwordStrength =
    form.password.length === 0
      ? 0
      : form.password.length < 6
      ? 1
      : form.password.length < 10
      ? 2
      : 3;

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-[#f3f5f4] dark:bg-[#0d1112] text-[#18201e] dark:text-[#edf2f0]">
      {/* Left 58%: Full-Bleed Calm Showcase */}
      <div className="lg:col-span-7 relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-14 bg-gradient-to-br from-[#e7efec] via-[#f3f5f4] to-[#e4eef0] dark:from-[#0f1b1c] dark:via-[#0d1112] dark:to-[#11191e]">
        {/* Soft Botanical Aura Orbs */}
        <div className="pointer-events-none absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-teal-400/20 dark:bg-teal-500/15 blur-[110px]" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-[380px] h-[380px] rounded-full bg-emerald-400/15 dark:bg-cyan-500/10 blur-[120px]" />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between">
          <BrandLogo size="lg" />
          <button
            type="button"
            onClick={toggleTheme}
            className="lg:hidden flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/80 dark:bg-white/10 border border-[#dce3e0] dark:border-white/10 text-xs font-semibold cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-teal-700" />
            )}
          </button>
        </div>

        {/* Center Content */}
        <div className="relative z-10 my-10 lg:my-auto space-y-8 max-w-2xl">
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/85 dark:bg-white/[0.06] backdrop-blur-md border border-[#dfe6e3] dark:border-white/10 shadow-xs">
            <img
              src={assets.group_users}
              alt="Community members"
              className="h-6 object-contain"
            />
            <div className="h-4 w-px bg-[#dfe6e3] dark:bg-white/15" />
            <div className="flex items-center gap-1.5">
              <div className="flex">
                {Array(5)
                  .fill(0)
                  .map((_, i) => (
                    <Star
                      key={i}
                      className="size-3.5 text-transparent fill-amber-400"
                    />
                  ))}
              </div>
              <span className="font-mono-meta text-[11px] font-medium text-[#5f6d68] dark:text-[#8fa09a]">
                12k+ creators &amp; builders
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl xl:text-[56px] font-extrabold font-display leading-[1.06] text-[#18201e] dark:text-[#edf2f0]">
              A calmer space for{" "}
              <span className="text-teal-700 dark:text-teal-400">
                meaningful connection.
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#5f6d68] dark:text-[#8fa09a] max-w-xl leading-relaxed">
              Share 24-hour visual stories, create artwork with AI right inside
              your composer, and message your circle in real time without the
              noise.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white/80 dark:bg-[#13191b]/80 backdrop-blur-md border border-[#dfe6e3] dark:border-white/10 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-300 flex items-center justify-center">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-[#18201e] dark:text-[#edf2f0]">
                AI Creative Studio
              </h3>
              <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] leading-relaxed">
                Turn simple text prompts into crisp visuals directly inside your
                post workflow.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white/80 dark:bg-[#13191b]/80 backdrop-blur-md border border-[#dfe6e3] dark:border-white/10 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                <Zap className="w-4.5 h-4.5" />
              </div>
              <h3 className="text-sm font-bold text-[#18201e] dark:text-[#edf2f0]">
                Real-Time Split Inbox
              </h3>
              <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] leading-relaxed">
                Zero-lag SSE messaging, live unread badges, and instant image
                sharing.
              </p>
            </div>
          </div>
        </div>

        <p className="relative z-10 font-mono-meta text-[11px] text-[#5f6d68] dark:text-[#8fa09a]">
          PingUp Community Platform
        </p>
      </div>

      {/* Right 42%: Clean Full-Height Auth Panel */}
      <div className="lg:col-span-5 bg-white dark:bg-[#13191b] border-t lg:border-t-0 lg:border-l border-[#e4e8e6] dark:border-white/[0.07] flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        <div className="hidden lg:flex justify-end">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f3f5f4] dark:bg-white/[0.06] border border-[#e4e8e6] dark:border-white/10 text-xs font-semibold text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white transition cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-300" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-teal-700" />
                Dark Mode
              </>
            )}
          </button>
        </div>

        <div className="w-full max-w-md mx-auto my-auto space-y-6 py-4">
          {/* Segmented Mode Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#f3f5f4] dark:bg-white/[0.05]">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === "login"
                  ? "bg-white dark:bg-[#1b2427] text-[#18201e] dark:text-white shadow-xs"
                  : "text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                mode === "register"
                  ? "bg-white dark:bg-[#1b2427] text-[#18201e] dark:text-white shadow-xs"
                  : "text-[#5f6d68] dark:text-[#8fa09a] hover:text-[#18201e] dark:hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-xs text-[#5f6d68] dark:text-[#8fa09a] mt-1">
              {mode === "login"
                ? "Sign in with your email or @username to continue."
                : "Fill in your details below to join PingUp."}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-medium text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" ? (
              <>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Alex Rivera"
                        value={form.full_name}
                        onChange={(e) =>
                          setForm({ ...form, full_name: e.target.value })
                        }
                        className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                      Username{" "}
                      <span className="font-normal text-[#5f6d68]">(opt)</span>
                    </label>
                    <div className="relative">
                      <AtSign className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="alex_rivera"
                        value={form.username}
                        onChange={(e) =>
                          setForm({ ...form, username: e.target.value })
                        }
                        className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      placeholder="alex@example.com"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                  Email or Username
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="alex@example.com or alex_rivera"
                    value={form.identifier}
                    onChange={(e) =>
                      setForm({ ...form, identifier: e.target.value })
                    }
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border border-[#dfe5e2] dark:border-white/10 rounded-xl outline-none focus:border-teal-600 dark:focus:border-teal-400 text-[#18201e] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5f6d68] hover:text-[#18201e] dark:hover:text-white cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {mode === "register" && form.password.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 flex gap-1">
                    {[1, 2, 3].map((step) => (
                      <div
                        key={step}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          passwordStrength >= step
                            ? passwordStrength === 1
                              ? "bg-rose-400"
                              : passwordStrength === 2
                              ? "bg-amber-400"
                              : "bg-teal-600 dark:bg-teal-400"
                            : "bg-[#dfe5e2] dark:bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono-meta text-[10px] text-[#5f6d68] dark:text-[#8fa09a]">
                    {passwordStrength === 1
                      ? "Min 6"
                      : passwordStrength === 2
                      ? "Good"
                      : "Strong"}
                  </span>
                </div>
              )}
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-[#18201e] dark:text-[#edf2f0] mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5f6d68] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="Re-enter password"
                    value={form.confirmPassword}
                    onChange={(e) =>
                      setForm({ ...form, confirmPassword: e.target.value })
                    }
                    className={`w-full pl-10 pr-10 py-2.5 text-sm bg-[#f3f5f4] dark:bg-white/[0.04] border rounded-xl outline-none text-[#18201e] dark:text-white ${
                      form.confirmPassword &&
                      form.confirmPassword !== form.password
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-[#dfe5e2] dark:border-white/10 focus:border-teal-600 dark:focus:border-teal-400"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5f6d68] hover:text-[#18201e] dark:hover:text-white cursor-pointer"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {form.confirmPassword.length > 0 && (
                  <p
                    className={`mt-1.5 text-[11px] font-semibold ${
                      form.password === form.confirmPassword
                        ? "text-teal-700 dark:text-teal-400"
                        : "text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {form.password === form.confirmPassword
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-4 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 active:scale-[0.98] transition text-white dark:text-[#0d1112] text-sm font-bold shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {mode === "login"
                    ? "Signing in..."
                    : "Creating account..."}
                </>
              ) : (
                <>
                  {mode === "login" ? "Sign In" : "Create Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-xs text-[#5f6d68] dark:text-[#8fa09a]">
            {mode === "login" ? (
              <>
                New to PingUp?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-bold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <div className="hidden lg:block" />
      </div>
    </div>
  );
};

export default Login;
