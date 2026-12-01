import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

const initialState = {
  connections: [],
  pendingConnections: [],
  followers: [],
  following: [],
};

export const fetchConnections = createAsyncThunk(
  "connections/fetchConnections",
  async (token) => {
    const { data } = await api.get("/api/user/connections", {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    return data.success ? data : null;
  }
);

const connectionsSlice = createSlice({
  name: "connections",
  initialState,
  reducers: {
    resetConnections: (state) => {
      state.connections = [];
      state.pendingConnections = [];
      state.followers = [];
      state.following = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchConnections.fulfilled, (state, action) => {
      if (action.payload) {
        state.connections = action.payload.connections;
        state.pendingConnections = action.payload.pendingConnections;
        state.followers = action.payload.followers;
        state.following = action.payload.following;
      }
    });
  },
});

export const { resetConnections } = connectionsSlice.actions;

export default connectionsSlice.reducer;
