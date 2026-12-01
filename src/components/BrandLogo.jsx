/**
 * Calm PingUp brand mark + wordmark in deep teal & seafoam.
 */
const BrandLogo = ({ size = "md", onClick }) => {
  const sizes = {
    sm: { box: "w-8 h-8 rounded-xl", icon: "w-4 h-4", text: "text-lg" },
    md: { box: "w-9 h-9 rounded-xl", icon: "w-4.5 h-4.5", text: "text-xl" },
    lg: { box: "w-11 h-11 rounded-2xl", icon: "w-5 h-5", text: "text-2xl" },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${
        onClick ? "cursor-pointer group" : ""
      }`}
    >
      <div
        className={`${s.box} bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-600 flex items-center justify-center shadow-md shadow-teal-700/20 group-hover:scale-105 transition-transform duration-200`}
      >
        <svg
          viewBox="0 0 28 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={s.icon}
        >
          <path
            d="M0.06 17.06L20.24 0L12.45 30.75L12.14 19.85L0.06 17.06Z"
            fill="white"
          />
          <path
            d="M13.8 13.29L27.94 17.52L7.23 35.21L13.8 13.29Z"
            fill="white"
            fillOpacity="0.85"
          />
        </svg>
      </div>
      <span
        className={`${s.text} font-extrabold font-display tracking-tight text-[#18201e] dark:text-[#edf2f0] flex items-center`}
      >
        Ping
        <span className="text-teal-700 dark:text-teal-400">Up</span>
      </span>
    </div>
  );
};

export default BrandLogo;
