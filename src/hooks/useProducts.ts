import {
  deleteProduct,
  getAllProducts,
  getCategories,
  getProductsByCategory,
} from "@/src/api/products";
import type {
  CategoryItem,
  Product,
  ProductListResponse,
} from "@/src/types/product";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

export const productKeys = {
  root: ["products"] as const,
  all: () => [...productKeys.root, "all"] as const,
  categories: () => [...productKeys.root, "categories"] as const,
  category: (category: string) =>
    [...productKeys.root, "category", category] as const,
};

const extractProducts = (response: ProductListResponse) => response.products;

const titleCase = (value: string) =>
  value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();

const normaliseCategory = (category: string | CategoryItem): CategoryItem => {
  if (typeof category === "string") {
    return {
      slug: category,
      name: titleCase(category),
      url: `https://dummyjson.com/products/category/${category}`,
    };
  }

  const slug = category.slug ?? category.name ?? "";
  return {
    slug,
    name: category.name ?? titleCase(slug),
    url: category.url ?? `https://dummyjson.com/products/category/${slug}`,
  };
};

export const useProducts = () =>
  useQuery({
    queryKey: productKeys.all(),
    queryFn: async () => extractProducts(await getAllProducts()),
  });

export const useCategories = () =>
  useQuery<CategoryItem[]>({
    queryKey: productKeys.categories(),
    queryFn: async () => {
      const categories = await getCategories();
      return categories.map(normaliseCategory);
    },
    staleTime: Infinity,
  });

export const useCategoryProducts = (category: string) =>
  useQuery({
    queryKey: productKeys.category(category),
    queryFn: async () => extractProducts(await getProductsByCategory(category)),
    enabled: Boolean(category),
  });

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  type Snapshot = [queryKey: QueryKey, data: Product[] | undefined];
  type DeleteContext = { previousSnapshots: Snapshot[] };

  return useMutation({
    mutationFn: (productId: number) => deleteProduct(productId),
    onMutate: async (productId: number) => {
      const affectedQueries = queryClient.getQueriesData<Product[]>({
        queryKey: productKeys.root,
      }) as Snapshot[];

      await Promise.all(
        affectedQueries.map(([queryKey]) =>
          queryClient.cancelQueries({ queryKey })
        )
      );

      affectedQueries.forEach(([queryKey, data]) => {
        if (!data) {
          return;
        }

        queryClient.setQueryData<Product[]>(
          queryKey,
          data.filter((product: Product) => product.id !== productId)
        );
      });

      return { previousSnapshots: affectedQueries } satisfies DeleteContext;
    },
    onError: (_error: unknown, _variables: number, context?: DeleteContext) => {
      context?.previousSnapshots.forEach(([queryKey, data]) => {
        queryClient.setQueryData<Product[] | undefined>(queryKey, data);
      });
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: productKeys.root });
    },
  });
};
