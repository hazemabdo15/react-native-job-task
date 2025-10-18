import type { Product } from "@/src/types/product";
import { Image, StyleSheet, Text, View } from "react-native";
import DeleteButton from "./DeleteButton";
import { colors } from "./theme";

interface Props {
  product: Product;
  canDelete?: boolean;
  onDelete?: () => void;
  deleting?: boolean;
}

const ProductCard = ({
  product,
  canDelete = false,
  onDelete,
  deleting,
}: Props) => (
  <View style={styles.card}>
    <Image source={{ uri: product.thumbnail }} style={styles.thumbnail} />

    <View style={styles.content}>
      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.subtitle}>{product.brand}</Text>
      <Text style={styles.price}>${product.price}</Text>
    </View>

    {canDelete && onDelete ? (
      <DeleteButton onPress={onDelete} loading={deleting} />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: 12,
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 4,
  },
  price: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "600",
    color: colors.primary,
  },
});

export default ProductCard;
