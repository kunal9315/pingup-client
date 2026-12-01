const Loading = ({ height = "100vh", label = "Loading..." }) => {
  return (
    <div
      style={{ height }}
      className="w-full flex flex-col items-center justify-center gap-4 bg-transparent"
    >
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-teal-500/20 blur-md animate-pulse absolute" />
        <div className="w-10 h-10 rounded-full border-[3px] border-[#dfe5e2] dark:border-white/10 border-t-teal-600 dark:border-t-teal-400 animate-spin" />
      </div>
      {label && (
        <p className="font-mono-meta text-[11px] font-medium tracking-widest uppercase text-[#5f6d68] dark:text-[#8fa09a]">
          {label}
        </p>
      )}
    </div>
  );
};

export default Loading;
