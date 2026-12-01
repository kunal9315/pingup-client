import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios.js";
import { toast } from "react-hot-toast";

const initialState = {
  value: null,
  status: "idle",
  error: null,
};

export const fetchUser = createAsyncThunk(
  "user/fetchUser",
  async (token, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/api/user/data", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (!data.success || !data.user) {
        return rejectWithValue(data.message || "Unable to load user profile");
      }

      return data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Cannot connect to backend server"
      );
    }
  }
);

export const updateUser = createAsyncThunk(
  "user/update",
  async ({ token, userData }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/api/user/update", userData, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (data.success) {
        toast.success(data.message);
        return data.user;
      } else {
        toast.error(data.message);
        return rejectWithValue(data.message);
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      toast.error(msg);
      return rejectWithValue(msg);
    }
  }
);

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.value = action.payload;
      state.status = action.payload ? "succeeded" : "idle";
      state.error = null;
    },
    resetUser: (state) => {
      state.value = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.value = action.payload;
        state.error = null;
      })
      .addCase(fetchUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to load user";
      })
      .addCase(updateUser.fulfilled, (state, action) => {
        if (action.payload) {
          state.value = action.payload;
        }
      });
  },
});

export const { setUser, resetUser } = userSlice.actions;

export default userSlice.reducer;
