import { Route, Routes, Navigate, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Feed from "./pages/Feed";
import Messages from "./pages/Messages";
import ChatBox from "./pages/ChatBox";
import Connections from "./pages/Connections";
import Discover from "./pages/Discover";
import Profile from "./pages/Profile";
import CreatePost from "./pages/CreatePost";
import Layout from "./pages/Layout";
import toast, { Toaster } from "react-hot-toast";
import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { fetchUser } from "./features/user/userSlice";
import { fetchConnections } from "./features/connections/connectionsSlice";
import { addMessage } from "./features/messages/messagesSlice";
import {
  addRealtimeNotification,
  fetchNotifications,
} from "./features/notifications/notificationsSlice";
import Notifications from "./components/Notifications";
import Loading from "./components/Loading";
import { useAuth } from "./context/auth";
import {
  playNotificationSound,
  unlockNotificationAudio,
} from "./utils/notificationSound";

const App = () => {
  const { user, token, isLoaded, getToken } = useAuth();
  const pathname = useLocation().pathname;
  const pathnameRef = useRef(pathname);

  const dispatch = useDispatch();

  useEffect(() => {
    const unlock = () => unlockNotificationAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (token) {
        const currentToken = await getToken();
        dispatch(fetchUser(currentToken));
        dispatch(fetchConnections(currentToken));
        dispatch(fetchNotifications(currentToken));
      }
    };

    fetchData();
  }, [token, getToken, dispatch]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const userId = user?._id;
    if (
      !token ||
      !userId ||
      userId === "pending" ||
      !import.meta.env.VITE_BASEURL
    ) {
      return;
    }

    const eventSource = new EventSource(
      `${import.meta.env.VITE_BASEURL}/api/message/${userId}?token=${encodeURIComponent(token)}`
    );

    eventSource.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (!message?.from_user_id?._id) return;
        if (pathnameRef.current === "/messages/" + message.from_user_id._id) {
          dispatch(addMessage(message));
        }
      } catch {
        // Ignore malformed SSE payloads
      }
    };

    eventSource.addEventListener("notification", (event) => {
      try {
        const notification = JSON.parse(event.data);
        if (!notification?._id) return;

        dispatch(addRealtimeNotification(notification));

        const isViewingSenderChat =
          notification.type === "message" &&
          pathnameRef.current === "/messages/" + notification.sender?._id;

        if (!isViewingSenderChat) {
          playNotificationSound();
          toast.custom(
            (t) => <Notifications t={t} notification={notification} />,
            { position: "bottom-right" }
          );
        }
      } catch {
        // Ignore malformed SSE notification payloads
      }
    });

    return () => {
      eventSource.close();
    };
  }, [token, user?._id, dispatch]);

  if (!isLoaded) {
    return <Loading label="Initializing session..." />;
  }

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          className:
            "!bg-white/95 dark:!bg-[#13191b]/95 !text-[#18201e] dark:!text-[#edf2f0] !border !border-[#e4e8e6] dark:!border-white/10 !shadow-lg !rounded-2xl !text-xs !font-semibold !backdrop-blur-xl",
        }}
      />
      <Routes>
        <Route path="/" element={!token ? <Login /> : <Layout />}>
          <Route index element={<Feed />} />
          <Route path="messages" element={<Messages />} />
          <Route path="messages/:userId" element={<ChatBox />} />
          <Route path="connections" element={<Connections />} />
          <Route path="discover" element={<Discover />} />
          <Route path="profile" element={<Profile />} />
          <Route path="profile/:profileId" element={<Profile />} />
          <Route path="create-post" element={<CreatePost />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
};

export default App;
