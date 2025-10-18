"use client";

import { memo } from "react";
import Image from "next/image";
import type { IProduct } from "@/interfaces";
import { IconEdit, IconTrash } from "@tabler/icons-react";

interface TableProps {
  products: IProduct[];
  onEdit: (product: IProduct) => void;
  onDelete: (id: string) => void;
}

const columns = [
  { label: "Image", key: "image" },
  { label: "Name", key: "name" },
  { label: "Description", key: "description" },
  { label: "Price", key: "price" },
  { label: "Category", key: "category" },
  { label: "Created", key: "createdAt" },
  { label: "Actions", key: "actions" },
];

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function truncate(text: string, max: number) {
  return text.length > max ? text.slice(0, max) + "..." : text;
}

export const Table = memo(function Table({
  products,
  onEdit,
  onDelete,
}: TableProps) {
  return (
    <div className="overflow-auto border border-slate-200 rounded-lg bg-white">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-slate-50 border-b border-slate-200">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className="px-4 py-3 text-left font-semibold text-slate-900"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.length > 0 ? (
            products.map((product) => (
              <tr
                key={product.id}
                className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50 transition-colors"
              >
                <td className="px-4 py-3">
                  {product.images?.[0] &&
                  product.images[0].startsWith("http") &&
                  !product.images[0].includes("localhost") ? (
                    <Image
                      src={product.images[0] || "/placeholder.svg"}
                      alt={product.name}
                      width={48}
                      height={48}
                      className="rounded object-contain w-12 h-12 bg-slate-100"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                      No img
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-900">
                  {truncate(product.name, 25)}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {truncate(product.description, 30)}
                </td>
                <td className="px-4 py-3 text-slate-900 font-medium">
                  ${product.price}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {product.category.name}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {formatDate(product.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onEdit(product)}
                      className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <IconEdit size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(product.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <IconTrash size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-slate-400"
              >
                No products found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
});
