import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as SecureStore from "expo-secure-store";
import { authAPI } from "../../services/api";

// Backend sends { message } for most errors, but { errors: [{msg}] } for validation failures.
const extractError = (err, fallback) => {
  const data = err.response?.data;
  if (!data) return fallback;
  if (data.message) return data.message;
  if (Array.isArray(data.errors) && data.errors.length > 0) return data.errors[0].msg;
  return fallback;
};

export const signup = createAsyncThunk("auth/signup", async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.signup(data);
    await SecureStore.setItemAsync("accessToken",  res.data.accessToken);
    await SecureStore.setItemAsync("refreshToken", res.data.refreshToken);
    return res.data;
  } catch (err) {
    return rejectWithValue(extractError(err, "অ্যাকাউন্ট তৈরিতে সমস্যা হয়েছে।"));
  }
});

export const login = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.login(data);
    await SecureStore.setItemAsync("accessToken",  res.data.accessToken);
    await SecureStore.setItemAsync("refreshToken", res.data.refreshToken);
    return res.data;
  } catch (err) {
    return rejectWithValue(extractError(err, "লগইনে সমস্যা হয়েছে।"));
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  try { await authAPI.logout(); } catch {}
  await SecureStore.deleteItemAsync("accessToken");
  await SecureStore.deleteItemAsync("refreshToken");
});

export const loadUser = createAsyncThunk("auth/loadUser", async (_, { rejectWithValue }) => {
  try {
    const token = await SecureStore.getItemAsync("accessToken");
    if (!token) return rejectWithValue("No token");
    const res = await authAPI.getMe();
    return res.data;
  } catch {
    return rejectWithValue("Failed to load user");
  }
});

export const updateProfile = createAsyncThunk("auth/updateProfile", async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.updateMe(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(extractError(err, "আপডেট করতে সমস্যা হয়েছে।"));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState: { user: null, loading: false, error: null, initialized: false },
  reducers: { clearError: (state) => { state.error = null; } },
  extraReducers: (builder) => {
    const pending  = (state) => { state.loading = true;  state.error = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(signup.pending,   pending)
      .addCase(signup.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload.user; })
      .addCase(signup.rejected,  rejected)

      .addCase(login.pending,    pending)
      .addCase(login.fulfilled,  (state, { payload }) => { state.loading = false; state.user = payload.user; })
      .addCase(login.rejected,   rejected)

      .addCase(logout.fulfilled, (state) => { state.user = null; })

      .addCase(loadUser.pending,    (state) => { state.loading = true; })
      .addCase(loadUser.fulfilled,  (state, { payload }) => { state.loading = false; state.user = payload.user; state.initialized = true; })
      .addCase(loadUser.rejected,   (state) => { state.loading = false; state.initialized = true; })

      .addCase(updateProfile.fulfilled, (state, { payload }) => { state.user = payload.user; });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
