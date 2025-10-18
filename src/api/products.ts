import type { CategoryItem, ProductListResponse } from "@/src/types/product";
import apiClient from "./client";

export interface DeleteProductResponse {
  isDeleted: boolean;
  deletedOn?: string;
}

export const getAllProducts = async (): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>("/products");
  return data;
};

export const getCategories = async (): Promise<(string | CategoryItem)[]> => {
  const { data } = await apiClient.get<(string | CategoryItem)[]>(
    "/products/categories"
  );
  return data;
};

export const getProductsByCategory = async (
  category: string
): Promise<ProductListResponse> => {
  const { data } = await apiClient.get<ProductListResponse>(
    `/products/category/${category}`
  );
  return data;
};

export const deleteProduct = async (
  id: number
): Promise<DeleteProductResponse> => {
  const { data } = await apiClient.delete<DeleteProductResponse>(
    `/products/${id}`
  );
  return data;
};
