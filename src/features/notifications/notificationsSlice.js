import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/axios";

const initialState = {
  items: [],
  loading: false,
};

export const fetchNotifications = createAsyncThunk(
  "notifications/fetchNotifications",
  async (token) => {
    const { data } = await api.get("/api/notification", {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return data.success ? data.notifications : [];
  }
);

export const markNotificationsRead = createAsyncThunk(
  "notifications/markRead",
  async ({ token, notificationId, all = false }) => {
    await api.post(
      "/api/notification/read",
      { notificationId, all },
      { headers: token ? { Authorization: `Bearer ${token}` } : undefined }
    );
    return { notificationId, all };
  }
);

export const clearAllNotifications = createAsyncThunk(
  "notifications/clearAll",
  async (token) => {
    await api.delete("/api/notification/clear", {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return true;
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addRealtimeNotification: (state, action) => {
      const incoming = action.payload;
      if (!incoming?._id) return;
      if (state.items.some((n) => n._id === incoming._id)) return;
      state.items = [incoming, ...state.items].slice(0, 50);
    },
    resetNotifications: (state) => {
      state.items = [];
      state.loading = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload || [];
      })
      .addCase(fetchNotifications.rejected, (state) => {
        state.loading = false;
      })
      .addCase(markNotificationsRead.fulfilled, (state, action) => {
        const { notificationId, all } = action.payload;
        if (all) {
          state.items = state.items.map((n) => ({ ...n, read: true }));
        } else if (notificationId) {
          state.items = state.items.map((n) =>
            n._id === notificationId ? { ...n, read: true } : n
          );
        }
      })
      .addCase(clearAllNotifications.fulfilled, (state) => {
        state.items = [];
      });
  },
});

export const { addRealtimeNotification, resetNotifications } =
  notificationsSlice.actions;

export default notificationsSlice.reducer;
