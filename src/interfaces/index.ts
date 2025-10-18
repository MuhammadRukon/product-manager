export interface ICategory {
  id: string;
  name: string;
  image: string;
  createdAt: string;
  updatedAt: string;
  description: null | string;
}

export interface IProduct {
  name: string;
  description: string;
  images: string[];
  price: number;
  id: string;
  category: ICategory;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface IProductCreate
  extends Omit<
    IProduct,
    "id" | "createdAt" | "updatedAt" | "category" | "slug"
  > {
  categoryId: string;
}

export interface IProductUpdate extends IProductCreate {}
