import { useState } from "react";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const Avatar = ({
  src,
  name = "User",
  className = "w-10 h-10",
  onClick,
  textClassName = "text-xs",
}) => {
  const [imgError, setImgError] = useState(false);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name}
        onClick={onClick}
        onError={() => setImgError(true)}
        className={`rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      onClick={onClick}
      aria-label={name}
      className={`rounded-full bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-700 text-white font-bold flex items-center justify-center select-none shrink-0 ${textClassName} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
