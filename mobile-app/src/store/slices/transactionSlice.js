import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { transactionAPI } from "../../services/api";

export const fetchTransactions = createAsyncThunk("transactions/fetchAll", async (params, { rejectWithValue }) => {
  try {
    const res = await transactionAPI.getAll(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to fetch");
  }
});

export const fetchSummary = createAsyncThunk("transactions/fetchSummary", async (params, { rejectWithValue }) => {
  try {
    const res = await transactionAPI.getSummary(params);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addTransaction = createAsyncThunk("transactions/add", async (data, { rejectWithValue }) => {
  try {
    const res = await transactionAPI.create(data);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to add");
  }
});

export const removeTransaction = createAsyncThunk("transactions/remove", async (id, { rejectWithValue }) => {
  try {
    await transactionAPI.remove(id);
    return id;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const transactionSlice = createSlice({
  name: "transactions",
  initialState: {
    list: [],
    pagination: null,
    summary: null,
    loading: false,
    error: null,
    budgetAlert: null,
  },
  reducers: {
    clearBudgetAlert: (state) => { state.budgetAlert = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending,  (state) => { state.loading = true; state.error = null; })
      .addCase(fetchTransactions.fulfilled,(state, { payload }) => {
        state.loading = false;
        // page > 1 হলে append করো (load more), না হলে replace করো (fresh/filter)
        if (payload.pagination?.page > 1) {
          state.list = [...state.list, ...payload.transactions];
        } else {
          state.list = payload.transactions;
        }
        state.pagination = payload.pagination;
      })
      .addCase(fetchTransactions.rejected, (state, { payload }) => { state.loading = false; state.error = payload; })

      .addCase(fetchSummary.fulfilled, (state, { payload }) => { state.summary = payload; })

      .addCase(addTransaction.fulfilled, (state, { payload }) => {
        state.list.unshift(payload.transaction);
        state.budgetAlert = payload.budgetAlert;
      })

      .addCase(removeTransaction.fulfilled, (state, { payload }) => {
        state.list = state.list.filter((t) => t._id !== payload);
      });
  },
});

export const { clearBudgetAlert } = transactionSlice.actions;
export default transactionSlice.reducer;
