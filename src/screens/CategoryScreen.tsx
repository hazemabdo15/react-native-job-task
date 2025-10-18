import OfflineBanner from "@/src/components/OfflineBanner";
import ProductCard from "@/src/components/ProductCard";
import { useAuth } from "@/src/hooks/useAuth";
import {
  useCategories,
  useCategoryProducts,
  useDeleteProduct,
} from "@/src/hooks/useProducts";
import type { CategoryItem, Product } from "@/src/types/product";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colors } from "../components/theme";

const DEFAULT_CATEGORY = "smartphones";

const FALLBACK_CATEGORY: CategoryItem = {
  slug: DEFAULT_CATEGORY,
  name: "Smartphones",
  url: `https://dummyjson.com/products/category/${DEFAULT_CATEGORY}`,
};

const CategoryScreen = () => {
  const { isSuperadmin } = useAuth();
  const {
    data: categories = [] as CategoryItem[],
    isLoading: loadingCategories,
  } = useCategories();
  const [selectedCategory, setSelectedCategory] =
    useState<string>(DEFAULT_CATEGORY);

  const deleteMutation = useDeleteProduct();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const productsQuery = useCategoryProducts(selectedCategory);
  const products = productsQuery.data ?? [];

  const categoryChips = useMemo<CategoryItem[]>(() => {
    if (!categories.length) {
      return [FALLBACK_CATEGORY];
    }

    return categories;
  }, [categories]);

  useEffect(() => {
    if (
      categories.length &&
      !categories.some((category) => category.slug === selectedCategory)
    ) {
      setSelectedCategory(categories[0].slug);
    }
  }, [categories, selectedCategory]);

  const handleDelete = async (id: number) => {
    if (!isSuperadmin) {
      return;
    }

    try {
      setDeletingId(id);
      await deleteMutation.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  };

  const renderItem = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      canDelete={isSuperadmin}
      deleting={deletingId === item.id && deleteMutation.isPending}
      onDelete={() => handleDelete(item.id)}
    />
  );

  return (
    <View style={styles.container}>
      <OfflineBanner />

      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {loadingCategories ? (
            <ActivityIndicator color={colors.primary} style={styles.loader} />
          ) : (
            categoryChips.map((category) => (
              <TouchableOpacity
                key={category.slug}
                style={[
                  styles.chip,
                  category.slug === selectedCategory && styles.chipActive,
                ]}
                onPress={() => setSelectedCategory(category.slug)}
              >
                <Text
                  style={[
                    styles.chipText,
                    category.slug === selectedCategory && styles.chipTextActive,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      </View>

      {productsQuery.isLoading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptyText}>
                No products in this category.
              </Text>
            </View>
          }
          refreshing={productsQuery.isRefetching}
          onRefresh={productsQuery.refetch}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  categoriesContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
    elevation: 1,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 999,
    backgroundColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
  },
  chipText: {
    color: colors.text,
    fontWeight: "500",
    textTransform: "capitalize",
  },
  chipTextActive: {
    color: colors.onPrimary,
  },
  listContent: {
    padding: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: colors.muted,
  },
  loader: {
    marginVertical: 8,
  },
});

export default CategoryScreen;
