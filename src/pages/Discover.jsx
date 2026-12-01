import { useCallback, useEffect, useState } from "react";
import { Compass, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import UserCard from "../components/UserCard";
import Loading from "../components/Loading";
import api from "../api/axios";
import { useAuth } from "../context/auth";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { fetchUser } from "../features/user/userSlice";

const Discover = () => {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [input, setInput] = useState(initialQuery);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const { getToken } = useAuth();

  const executeSearch = useCallback(
    async (queryText) => {
      try {
        setLoading(true);
        const { data } = await api.post(
          "/api/user/discover",
          { input: queryText },
          {
            headers: { Authorization: `Bearer ${await getToken()}` },
          }
        );

        if (data.success) {
          setUsers(data.users);
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    },
    [getToken]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
    executeSearch(trimmed);
  };

  useEffect(() => {
    getToken().then((token) => {
      dispatch(fetchUser(token));
    });
  }, [dispatch, getToken]);

  useEffect(() => {
    const q = searchParams.get("q") || "";
    const timer = setTimeout(() => {
      setInput(q);
      executeSearch(q);
    }, 0);
    return () => clearTimeout(timer);
  }, [searchParams, executeSearch]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#18201e] dark:text-[#edf2f0]">
            Discover People
          </h1>
          <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] mt-1">
            Browse creators, builders, and friends across the PingUp community.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="w-full md:w-96 bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/10 rounded-2xl p-1.5 shadow-xs flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5f6d68] w-4 h-4" />
            <input
              type="text"
              placeholder="Name, @handle, or city..."
              className="pl-9 pr-3 py-2 w-full bg-transparent text-sm text-[#18201e] dark:text-[#edf2f0] placeholder-[#5f6d68] dark:placeholder-[#8fa09a] outline-none"
              onChange={(e) => setInput(e.target.value)}
              value={input}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 active:scale-95 text-white dark:text-[#0d1112] transition cursor-pointer disabled:opacity-50 shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <Loading height="55vh" label="Loading directory..." />
      ) : users.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {users.map((user) => (
            <UserCard user={user} key={user._id} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-[#13191b] border border-[#e4e8e6] dark:border-white/[0.07] rounded-2xl p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-500/12 text-teal-700 dark:text-teal-300 flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6" />
          </div>
          <h3 className="text-base font-extrabold font-display text-[#18201e] dark:text-white">
            No matching people found
          </h3>
          <p className="text-sm text-[#5f6d68] dark:text-[#8fa09a] max-w-sm mx-auto">
            Try a different keyword or clear your search to view all community
            members.
          </p>
          {input && (
            <button
              type="button"
              onClick={() => {
                setInput("");
                setSearchParams({});
                executeSearch("");
              }}
              className="mt-1 px-4 py-2 rounded-xl text-xs font-semibold bg-teal-700 text-white cursor-pointer"
            >
              Show Everyone
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Discover;
