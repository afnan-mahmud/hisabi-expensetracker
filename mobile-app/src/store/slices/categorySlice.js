import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { categoryAPI } from "../../services/api";

export const fetchCategories = createAsyncThunk("categories/fetchAll", async (params, { rejectWithValue }) => {
  try {
    const res = await categoryAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addCategory = createAsyncThunk("categories/add", async (data, { rejectWithValue }) => {
  try {
    const res = await categoryAPI.create(data);
    return res.data.category;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to create");
  }
});

export const removeCategory = createAsyncThunk("categories/remove", async (id, { rejectWithValue }) => {
  try {
    await categoryAPI.remove(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const categorySlice = createSlice({
  name: "categories",
  initialState: { list: [], grouped: {}, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending,   (state) => { state.loading = true; })
      .addCase(fetchCategories.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.list    = payload.categories;
        state.grouped = payload.grouped;
      })
      .addCase(fetchCategories.rejected,  (state, { payload }) => { state.loading = false; state.error = payload; })
      .addCase(addCategory.fulfilled,     (state, { payload }) => { state.list.push(payload); })
      .addCase(removeCategory.fulfilled,  (state, { payload }) => {
        state.list = state.list.filter((c) => c._id !== payload);
      });
  },
});

export default categorySlice.reducer;
