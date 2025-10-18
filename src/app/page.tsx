"use client";
import { useEffect, useState } from "react";
import type { IProduct, IProductCreate, IProductUpdate } from "@/interfaces";
import { Input } from "@/app/components/input";
import { Table } from "@/app/components/table";
import { ProductModal, ConfirmModal } from "@/app/components/product-modal";
import { Sidebar } from "@/app/components/sidebar";
import { useAppSelector, useAppDispatch } from "@/store/hooks";
import { fetchCategories } from "@/store/slices/categorySlice";
import {
  fetchProducts,
  searchProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/store/slices/productsSlice";
import { useRouter } from "next/navigation";
import { SelectCategory } from "./components/select-category";

export default function Page() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { token, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth
  );
  const products = useAppSelector((state) => state.products.products);
  const categories = useAppSelector((state) => state.category.categories);
  const pagination = useAppSelector((state) => state.products.pagination);
  const productsLoading = useAppSelector((state) => state.products.isLoading);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);

  const currentPage = pagination.offset / pagination.limit + 1;
  const hasNextPage = products.length === pagination.limit;

  const handleAdd = () => {
    setEditingProduct(null);
    setIsModalOpen(true);
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("");
  };

  const handleEdit = (product: IProduct) => {
    setEditingProduct(product);
    setIsModalOpen(true);
  };

  const handleDelete = (productId: string) => {
    setProductToDelete(productId);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (token && productToDelete) {
      dispatch(
        deleteProduct({
          token,
          id: productToDelete,
          pagination: {
            offset: pagination.offset,
            limit: pagination.limit,
            categoryId: selectedCategory || undefined,
          },
        })
      );
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const handlePrevious = () => {
    if (pagination.offset > 0 && token) {
      dispatch(
        fetchProducts({
          token,
          offset: pagination.offset - pagination.limit,
          limit: pagination.limit,
          categoryId: selectedCategory || undefined,
        })
      );
    }
  };

  const handleNext = () => {
    if (hasNextPage && token) {
      dispatch(
        fetchProducts({
          token,
          offset: pagination.offset + pagination.limit,
          limit: pagination.limit,
          categoryId: selectedCategory || undefined,
        })
      );
    }
  };

  const handleSubmit = (product: IProductCreate | IProductUpdate) => {
    if (!token) return;

    if (editingProduct) {
      dispatch(
        updateProduct({
          token,
          id: editingProduct.id,
          product: product as IProductUpdate,
          pagination: {
            offset: pagination.offset,
            limit: pagination.limit,
            categoryId: selectedCategory || undefined,
          },
        })
      );
    } else {
      dispatch(
        createProduct({
          token,
          product: product as IProductCreate,
          pagination: {
            offset: pagination.offset,
            limit: pagination.limit,
            categoryId: selectedCategory || undefined,
          },
        })
      );
    }
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (token) {
      dispatch(fetchCategories(token));
      dispatch(fetchProducts({ token, offset: 0, limit: 10 }));
    }
  }, [dispatch, token]);

  useEffect(() => {
    if (token && debouncedSearch) {
      dispatch(searchProducts({ token, searchedText: debouncedSearch }));
    } else if (token && !debouncedSearch) {
      dispatch(
        fetchProducts({
          token,
          offset: 0,
          limit: 10,
          categoryId: selectedCategory || undefined,
        })
      );
    }
  }, [debouncedSearch, selectedCategory, dispatch, token]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/auth/login");
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-lg text-slate-900">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />

      <main className="flex-1 flex flex-col p-6 overflow-hidden">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-slate-900">Products</h1>

            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors"
            >
              Add Product
            </button>
          </div>

          <div className="flex gap-3 w-1/2">
            <div className="max-w-52 min-w-42">
              <Input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
              />
            </div>
            <SelectCategory
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              categories={categories}
            />

            <button
              disabled={!search && !selectedCategory}
              onClick={handleResetFilters}
              className="px-4 py-2 bg-slate-200 text-slate-900 rounded-md hover:bg-slate-300 transition-colors whitespace-nowrap disabled:opacity-50 disabled:hover:bg-slate-200 disabled:cursor-not-allowed"
            >
              Reset Filters
            </button>
          </div>
        </div>

        <Table
          products={products}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />

        {!debouncedSearch && (
          <div className="flex justify-end items-center gap-3 mt-4 pt-4 border-t border-slate-200">
            <button
              onClick={handlePrevious}
              disabled={pagination.offset === 0}
              className="px-4 py-2 bg-slate-200 text-slate-900 rounded-md hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-slate-900">Page {currentPage}</span>
            <button
              onClick={handleNext}
              disabled={!hasNextPage}
              className="px-4 py-2 bg-slate-200 text-slate-900 rounded-md hover:bg-slate-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}

        <ProductModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingProduct(null);
          }}
          product={editingProduct}
          categories={categories}
          onSubmit={handleSubmit}
        />

        <ConfirmModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setProductToDelete(null);
          }}
          onConfirm={confirmDelete}
          title="Delete Product"
          message="Are you sure you want to delete this product? This action cannot be undone."
          confirmText="Delete"
          cancelText="Cancel"
          isLoading={productsLoading}
        />
      </main>
    </div>
  );
}
