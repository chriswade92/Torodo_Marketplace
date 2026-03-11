import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const getHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
});

// ─── Public ───────────────────────────────────────────────
export const fetchVendors = createAsyncThunk('vendors/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await axios.get(`/api/vendors?${query}`);
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to fetch vendors');
  }
});

export const fetchVendorById = createAsyncThunk('vendors/fetchById', async (id, { rejectWithValue }) => {
  try {
    const res = await axios.get(`/api/vendors/${id}`);
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to fetch vendor');
  }
});

// ─── Vendor (own shop) ────────────────────────────────────
export const registerVendor = createAsyncThunk('vendors/register', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.post('/api/vendors/register', data, getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Registration failed');
  }
});

export const fetchMyVendorProfile = createAsyncThunk('vendors/fetchMyProfile', async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get('/api/vendors/me/profile', getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to fetch vendor profile');
  }
});

export const updateMyVendorProfile = createAsyncThunk('vendors/updateMyProfile', async (data, { rejectWithValue }) => {
  try {
    const res = await axios.put('/api/vendors/me/profile', data, getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to update profile');
  }
});

export const fetchMyVendorDashboard = createAsyncThunk('vendors/fetchMyDashboard', async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get('/api/vendors/me/dashboard', getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to fetch dashboard');
  }
});

export const fetchMyVendorOrders = createAsyncThunk('vendors/fetchMyOrders', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await axios.get(`/api/vendors/me/orders?${query}`, getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to fetch orders');
  }
});

// ─── Admin ────────────────────────────────────────────────
export const fetchAllVendorsAdmin = createAsyncThunk('vendors/fetchAllAdmin', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const res = await axios.get(`/api/vendors/admin/all?${query}`, getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to fetch vendors');
  }
});

export const updateVendorStatus = createAsyncThunk('vendors/updateStatus', async ({ id, status, rejectionReason }, { rejectWithValue }) => {
  try {
    const res = await axios.put(`/api/vendors/admin/${id}/status`, { status, rejectionReason }, getHeaders());
    return res.data;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to update vendor status');
  }
});

export const deleteVendorAdmin = createAsyncThunk('vendors/deleteAdmin', async (id, { rejectWithValue }) => {
  try {
    await axios.delete(`/api/vendors/admin/${id}`, getHeaders());
    return id;
  } catch (e) {
    return rejectWithValue(e.response?.data?.error || 'Failed to delete vendor');
  }
});

// ─── Slice ────────────────────────────────────────────────
const vendorSlice = createSlice({
  name: 'vendors',
  initialState: {
    // public list
    vendors: [],
    total: 0,
    selectedVendor: null,
    // own shop
    myProfile: null,
    myDashboard: null,
    myOrders: [],
    // admin
    adminVendors: [],
    adminTotal: 0,
    loading: false,
    error: null,
    success: null,
  },
  reducers: {
    clearVendorError: (state) => { state.error = null; },
    clearVendorSuccess: (state) => { state.success = null; },
  },
  extraReducers: (builder) => {
    const pending = (state) => { state.loading = true; state.error = null; };
    const rejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(fetchVendors.pending, pending)
      .addCase(fetchVendors.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.vendors = payload.vendors;
        state.total = payload.total;
      })
      .addCase(fetchVendors.rejected, rejected)

      .addCase(fetchVendorById.pending, pending)
      .addCase(fetchVendorById.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.selectedVendor = payload;
      })
      .addCase(fetchVendorById.rejected, rejected)

      .addCase(registerVendor.pending, pending)
      .addCase(registerVendor.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.myProfile = payload.vendor;
        state.success = payload.message;
      })
      .addCase(registerVendor.rejected, rejected)

      .addCase(fetchMyVendorProfile.pending, pending)
      .addCase(fetchMyVendorProfile.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.myProfile = payload;
      })
      .addCase(fetchMyVendorProfile.rejected, rejected)

      .addCase(updateMyVendorProfile.pending, pending)
      .addCase(updateMyVendorProfile.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.myProfile = payload;
        state.success = 'Profile updated';
      })
      .addCase(updateMyVendorProfile.rejected, rejected)

      .addCase(fetchMyVendorDashboard.pending, pending)
      .addCase(fetchMyVendorDashboard.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.myDashboard = payload;
      })
      .addCase(fetchMyVendorDashboard.rejected, rejected)

      .addCase(fetchMyVendorOrders.pending, pending)
      .addCase(fetchMyVendorOrders.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.myOrders = payload.orders;
      })
      .addCase(fetchMyVendorOrders.rejected, rejected)

      .addCase(fetchAllVendorsAdmin.pending, pending)
      .addCase(fetchAllVendorsAdmin.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.adminVendors = payload.vendors;
        state.adminTotal = payload.total;
      })
      .addCase(fetchAllVendorsAdmin.rejected, rejected)

      .addCase(updateVendorStatus.pending, pending)
      .addCase(updateVendorStatus.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.success = payload.message;
        const idx = state.adminVendors.findIndex(v => v._id === payload.vendor._id);
        if (idx !== -1) state.adminVendors[idx] = payload.vendor;
      })
      .addCase(updateVendorStatus.rejected, rejected)

      .addCase(deleteVendorAdmin.pending, pending)
      .addCase(deleteVendorAdmin.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.adminVendors = state.adminVendors.filter(v => v._id !== payload);
      })
      .addCase(deleteVendorAdmin.rejected, rejected);
  }
});

export const { clearVendorError, clearVendorSuccess } = vendorSlice.actions;
export default vendorSlice.reducer;
