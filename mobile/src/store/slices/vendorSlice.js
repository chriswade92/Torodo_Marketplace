import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../../config/api';

const getHeaders = async () => {
  const token = await AsyncStorage.getItem('token');
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const fetchVendors = createAsyncThunk(
  'vendors/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const query = Object.entries(params).map(([k, v]) => `${k}=${v}`).join('&');
      const response = await axios.get(`${API_BASE_URL}/vendors${query ? '?' + query : ''}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch vendors');
    }
  }
);

export const fetchVendorById = createAsyncThunk(
  'vendors/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/vendors/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch vendor');
    }
  }
);

export const fetchVendorProducts = createAsyncThunk(
  'vendors/fetchProducts',
  async ({ vendorId, category }, { rejectWithValue }) => {
    try {
      const query = category ? `?category=${category}` : '';
      const response = await axios.get(`${API_BASE_URL}/vendors/${vendorId}/products${query}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch vendor products');
    }
  }
);

const vendorSlice = createSlice({
  name: 'vendors',
  initialState: {
    vendors: [],
    total: 0,
    selectedVendor: null,
    vendorProducts: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearVendorError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVendors.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchVendors.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.vendors = payload.vendors;
        state.total = payload.total;
      })
      .addCase(fetchVendors.rejected, (state, { payload }) => { state.loading = false; state.error = payload; })

      .addCase(fetchVendorById.pending, (state) => { state.loading = true; })
      .addCase(fetchVendorById.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.selectedVendor = payload;
      })
      .addCase(fetchVendorById.rejected, (state, { payload }) => { state.loading = false; state.error = payload; })

      .addCase(fetchVendorProducts.pending, (state) => { state.loading = true; })
      .addCase(fetchVendorProducts.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.vendorProducts = payload.products;
      })
      .addCase(fetchVendorProducts.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });
  }
});

export const { clearVendorError } = vendorSlice.actions;
export default vendorSlice.reducer;
