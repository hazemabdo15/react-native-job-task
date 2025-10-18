import OfflineBanner from "@/src/components/OfflineBanner";
import ProductCard from "@/src/components/ProductCard";
import { useAuth } from "@/src/hooks/useAuth";
import { useDeleteProduct, useProducts } from "@/src/hooks/useProducts";
import type { Product } from "@/src/types/product";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../components/theme";

const AllProductsScreen = () => {
  const { isSuperadmin } = useAuth();
  const { data, isLoading, refetch, isRefetching } = useProducts();
  const deleteMutation = useDeleteProduct();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const products = data ?? [];

  const handleDelete = async (productId: number) => {
    try {
      setDeletingId(productId);
      await deleteMutation.mutateAsync(productId);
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

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={styles.centered}>
            <Text style={styles.emptyText}>No products available.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
});

export default AllProductsScreen;
