import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Image, ActivityIndicator, ScrollView
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import { fetchVendorById, fetchVendorProducts } from '../../store/slices/vendorSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { Colors } from '../../constants/Colors';
import { UPLOADS_BASE_URL } from '../../config/api';
import { getLocalProductImage } from '../../constants/productImages';

const fmt = (n) => `${Math.round(n || 0).toLocaleString('fr-SN')} FCFA`;

const CAT_COLORS = {
  dairy: '#64CFF6', vegetables: '#82D173', fruits: '#FFD93D', poultry: '#F7A655',
  fish: '#A97CFF', meat: '#FF5E7E', grains: '#F7A655', spices: '#F7A655',
};

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'dairy', label: '🥛 Dairy' },
  { id: 'vegetables', label: '🥬 Veggies' },
  { id: 'fruits', label: '🍎 Fruits' },
  { id: 'poultry', label: '🐔 Poultry' },
  { id: 'fish', label: '🐟 Fish' },
  { id: 'meat', label: '🥩 Meat' },
  { id: 'grains', label: '🌾 Grains' },
];

const getImageSource = (product) => {
  if (product?.images?.length) {
    const primary = product.images.find(i => i.isPrimary) || product.images[0];
    if (primary?.url) return { uri: `${UPLOADS_BASE_URL}${primary.url}` };
  }
  return getLocalProductImage(product);
};

const VendorDetailScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { vendorId } = route.params;
  const { selectedVendor, vendorProducts, loading } = useSelector(s => s.vendors);
  const [activeCategory, setActiveCategory] = useState('all');
  const [added, setAdded] = useState({});

  useEffect(() => {
    dispatch(fetchVendorById(vendorId));
    dispatch(fetchVendorProducts({ vendorId }));
  }, [vendorId]);

  const handleCategoryFilter = (cat) => {
    setActiveCategory(cat);
    dispatch(fetchVendorProducts({ vendorId, category: cat !== 'all' ? cat : undefined }));
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart({ product, quantity: 1 }));
    setAdded(a => ({ ...a, [product._id]: true }));
    setTimeout(() => setAdded(a => ({ ...a, [product._id]: false })), 1200);
  };

  const vendor = selectedVendor;

  const renderProduct = ({ item }) => {
    const imgSrc = getImageSource(item);
    const isAdded = added[item._id];
    return (
      <View style={styles.productCard}>
        <View style={styles.productImg}>
          {imgSrc ? (
            <Image source={imgSrc} style={styles.productImgInner} resizeMode="cover" />
          ) : (
            <Text style={{ fontSize: 32 }}>📦</Text>
          )}
        </View>
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
          <View style={[styles.catTag, { backgroundColor: (CAT_COLORS[item.category] || Colors.primary) + '20' }]}>
            <Text style={[styles.catTagText, { color: CAT_COLORS[item.category] || Colors.primary }]}>{item.category}</Text>
          </View>
          <Text style={styles.productPrice}>{fmt(item.price)} / {item.inventory?.unit}</Text>
          <Text style={styles.stock}>{item.inventory?.quantity > 0 ? `In stock: ${item.inventory.quantity}` : 'Out of stock'}</Text>
        </View>
        <TouchableOpacity
          style={[styles.addBtn, isAdded && styles.addBtnAdded, item.inventory?.quantity === 0 && styles.addBtnDisabled]}
          onPress={() => handleAddToCart(item)}
          disabled={item.inventory?.quantity === 0}
        >
          <Icon name={isAdded ? 'check' : 'plus'} size={18} color="#fff" />
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && !vendor) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={vendorProducts}
        keyExtractor={item => item._id}
        renderItem={renderProduct}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* Vendor header */}
            <View style={styles.header}>
              <View style={styles.logoWrap}>
                {vendor?.logo ? (
                  <Image source={{ uri: vendor.logo }} style={styles.logo} />
                ) : (
                  <View style={styles.logoPlaceholder}>
                    <Text style={{ fontSize: 36 }}>🏪</Text>
                  </View>
                )}
              </View>
              <Text style={styles.shopName}>{vendor?.shopName}</Text>
              {vendor?.description ? (
                <Text style={styles.shopDesc}>{vendor.description}</Text>
              ) : null}
              <View style={styles.metaRow}>
                {vendor?.location?.city && (
                  <View style={styles.metaItem}>
                    <Icon name="map-pin" size={13} color={Colors.subText} />
                    <Text style={styles.metaText}>{vendor.location.city}</Text>
                  </View>
                )}
                {vendor?.contact?.phone && (
                  <View style={styles.metaItem}>
                    <Icon name="phone" size={13} color={Colors.subText} />
                    <Text style={styles.metaText}>{vendor.contact.phone}</Text>
                  </View>
                )}
                {vendor?.rating?.count > 0 && (
                  <View style={styles.metaItem}>
                    <Icon name="star" size={13} color="#FFD93D" />
                    <Text style={styles.metaText}>{vendor.rating.average.toFixed(1)}</Text>
                  </View>
                )}
              </View>
              <View style={styles.cats}>
                {(vendor?.categories || []).map(c => (
                  <View key={c} style={[styles.catBadge, { backgroundColor: (CAT_COLORS[c] || Colors.primary) + '20' }]}>
                    <Text style={[styles.catBadgeText, { color: CAT_COLORS[c] || Colors.primary }]}>{c}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Category filter */}
            <FlatList
              horizontal
              data={CATEGORIES.filter(c => c.id === 'all' || (vendor?.categories || []).includes(c.id))}
              keyExtractor={i => i.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.catFilters}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.catBtn, activeCategory === item.id && styles.catBtnActive]}
                  onPress={() => handleCategoryFilter(item.id)}
                >
                  <Text style={[styles.catBtnText, activeCategory === item.id && styles.catBtnTextActive]}>{item.label}</Text>
                </TouchableOpacity>
              )}
            />

            <Text style={styles.productsTitle}>Products ({vendorProducts.length})</Text>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📦</Text>
            <Text style={styles.emptyText}>No products in this category</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { backgroundColor: '#fff', padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F0F0F0', marginBottom: 4 },
  logoWrap: { marginBottom: 12 },
  logo: { width: 80, height: 80, borderRadius: 16 },
  logoPlaceholder: { width: 80, height: 80, borderRadius: 16, backgroundColor: Colors.primary + '20', justifyContent: 'center', alignItems: 'center' },
  shopName: { fontSize: 22, fontWeight: '800', color: '#1A1A1A', marginBottom: 6, textAlign: 'center' },
  shopDesc: { fontSize: 14, color: Colors.subText, textAlign: 'center', lineHeight: 20, marginBottom: 12 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginBottom: 12 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 13, color: Colors.subText },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  catBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 14 },
  catBadgeText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  catFilters: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  catBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8E8E8' },
  catBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catBtnText: { fontSize: 13, fontWeight: '500', color: Colors.subText },
  catBtnTextActive: { color: '#fff', fontWeight: '700' },
  productsTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', paddingHorizontal: 16, paddingBottom: 8 },
  list: { paddingBottom: 24 },
  productCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginBottom: 10, borderRadius: 12, padding: 12, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
  productImg: { width: 64, height: 64, borderRadius: 10, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  productImgInner: { width: 64, height: 64 },
  productInfo: { flex: 1 },
  productName: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  catTag: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, marginBottom: 4 },
  catTagText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  productPrice: { fontSize: 14, fontWeight: '700', color: Colors.primary, marginBottom: 2 },
  stock: { fontSize: 11, color: Colors.subText },
  addBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  addBtnAdded: { backgroundColor: '#82D173' },
  addBtnDisabled: { backgroundColor: '#E0E0E0' },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 40, marginBottom: 10 },
  emptyText: { fontSize: 14, color: Colors.subText },
});

export default VendorDetailScreen;
