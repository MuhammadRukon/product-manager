import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { IProduct, IProductCreate, IProductUpdate } from "@/interfaces";

interface ProductsState {
  products: IProduct[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    offset: number;
    limit: number;
  };
}

const initialState: ProductsState = {
  products: [],
  isLoading: false,
  error: null,
  pagination: {
    offset: 0,
    limit: 10,
  },
};

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (
    {
      token,
      offset = 0,
      limit = 10,
      categoryId,
    }: { token: string; offset?: number; limit?: number; categoryId?: string },
    { rejectWithValue }
  ) => {
    try {
      let url = `${process.env.NEXT_PUBLIC_BASE_URL}/products?offset=${offset}&limit=${limit}`;
      if (categoryId) url += `&categoryId=${categoryId}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok)
        return rejectWithValue(data.message || "Failed to fetch products");
      return {
        products: data as IProduct[],
        offset,
        limit,
      };
    } catch {
      return rejectWithValue("Failed to fetch products");
    }
  }
);

export const searchProducts = createAsyncThunk(
  "products/searchProducts",
  async (
    { token, searchedText }: { token: string; searchedText: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/products/search?searchedText=${searchedText}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json();
      if (!res.ok)
        return rejectWithValue(data.message || "Failed to search products");
      return {
        products: Array.isArray(data) ? (data as IProduct[]) : [],
        offset: 0,
        limit: 10,
      };
    } catch {
      return rejectWithValue("Failed to search products");
    }
  }
);

export const createProduct = createAsyncThunk(
  "products/createProduct",
  async (
    {
      token,
      product,
      pagination,
    }: {
      token: string;
      product: IProductCreate;
      pagination: { offset: number; limit: number; categoryId?: string };
    },
    { rejectWithValue, dispatch }
  ) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });
      const data = await res.json();
      if (!res.ok)
        return rejectWithValue(data.message || "Failed to create product");
      dispatch(fetchProducts({ token, ...pagination }));
      return data as IProduct;
    } catch {
      return rejectWithValue("Failed to create product");
    }
  }
);

export const updateProduct = createAsyncThunk(
  "products/updateProduct",
  async (
    {
      token,
      id,
      product,
      pagination,
    }: {
      token: string;
      id: string;
      product: IProductUpdate;
      pagination: { offset: number; limit: number; categoryId?: string };
    },
    { rejectWithValue, dispatch }
  ) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/products/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(product),
        }
      );
      const data = await res.json();
      if (!res.ok)
        return rejectWithValue(data.message || "Failed to update product");
      dispatch(fetchProducts({ token, ...pagination }));
      return data as IProduct;
    } catch {
      return rejectWithValue("Failed to update product");
    }
  }
);

export const deleteProduct = createAsyncThunk(
  "products/deleteProduct",
  async (
    {
      token,
      id,
      pagination,
    }: {
      token: string;
      id: string;
      pagination: { offset: number; limit: number; categoryId?: string };
    },
    { rejectWithValue, dispatch }
  ) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/products/${id}`,
        { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        const data = await res.json();
        return rejectWithValue(data.message || "Failed to delete product");
      }
      dispatch(fetchProducts({ token, ...pagination }));
      return id;
    } catch {
      return rejectWithValue("Failed to delete product");
    }
  }
);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setPagination: (
      state,
      action: PayloadAction<{ offset: number; limit: number }>
    ) => {
      state.pagination.offset = action.payload.offset;
      state.pagination.limit = action.payload.limit;
    },
    resetLoading: (state) => {
      state.isLoading = false;
    },
  },
  extraReducers: (builder) => {

    const handlePending = (state: ProductsState) => {
      state.isLoading = true;
      state.error = null;
    };
    const handleRejected = (state: ProductsState, action: any) => {
      state.isLoading = false;
      state.error = action.payload as string;
    };
    const handleFulfilled = (
      state: ProductsState,
      action: PayloadAction<{
        products: IProduct[];
        offset: number;
        limit: number;
      }>
    ) => {
      state.isLoading = false;
      state.products = action.payload.products;
      state.pagination = {
        offset: action.payload.offset,
        limit: action.payload.limit,
      };
    };


    [fetchProducts, searchProducts].forEach((thunk) => {
      builder.addCase(thunk.pending, handlePending);
      builder.addCase(thunk.fulfilled, handleFulfilled);
      builder.addCase(thunk.rejected, handleRejected);
    });

    [createProduct, updateProduct, deleteProduct].forEach((thunk) => {
      builder.addCase(thunk.rejected, handleRejected);
    });
  },
});

export const { setPagination, resetLoading } = productsSlice.actions;
export default productsSlice.reducer;
