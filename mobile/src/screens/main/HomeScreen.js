import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, ActivityIndicator, Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Colors } from '../../constants/Colors';
import Icon from 'react-native-vector-icons/Feather';
import { fetchProducts } from '../../store/slices/productSlice';
import { fetchVendors } from '../../store/slices/vendorSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { UPLOADS_BASE_URL } from '../../config/api';
import { getLocalProductImage, HERO_IMAGE } from '../../constants/productImages';

const CATEGORIES = [
  { id: 'all',        name: 'All',      icon: '🌿', color: Colors.primary },
  { id: 'dairy',      name: 'Dairy',    icon: '🥛', color: '#64CFF6' },
  { id: 'vegetables', name: 'Veggies',  icon: '🥬', color: '#82D173' },
  { id: 'fruits',     name: 'Fruits',   icon: '🍎', color: '#FFD93D' },
  { id: 'poultry',    name: 'Poultry',  icon: '🐔', color: '#F7A655' },
  { id: 'fish',       name: 'Fish',     icon: '🐟', color: '#A97CFF' },
  { id: 'meat',       name: 'Meat',     icon: '🥩', color: '#FF5E7E' },
  { id: 'grains',     name: 'Grains',   icon: '🌾', color: '#F7A655' },
  { id: 'beverages',  name: 'Drinks',   icon: '🥤', color: '#64CFF6' },
];

const CAT_COLORS = {
  dairy: '#64CFF6', vegetables: '#82D173', fruits: '#FFD93D',
  poultry: '#F7A655', fish: '#A97CFF', meat: '#FF5E7E',
  grains: '#F7A655', spices: '#F7A655', beverages: '#64CFF6',
};

const getProductImageSource = (product) => {
  if (product?.images?.length) {
    const primary = product.images.find(img => img.isPrimary);
    const url = primary?.url || product.images[0]?.url;
    if (url) return { type: 'uri', source: { uri: `${UPLOADS_BASE_URL}${url}` } };
  }
  const local = getLocalProductImage(product);
  if (local) return { type: 'local', source: local };
  return null;
};

const fmt = (amount) => `${Math.round(amount || 0).toLocaleString('fr-SN')} FCFA`;

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { products, featuredProducts, loading } = useSelector(state => state.products);
  const { vendors } = useSelector(state => state.vendors);

  useEffect(() => {
    dispatch(fetchProducts());
    dispatch(fetchVendors({ limit: 6 }));
  }, [dispatch]);

  const displayFeatured = (featuredProducts?.length ? featuredProducts : products || []).slice(0, 8);

  const handleAddToCart = (product) => {
    dispatch(addToCart({ product: { _id: product._id, name: product.name, price: product.price, unit: product.unit, category: product.category }, quantity: 1 }));
  };

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning,';
    if (h < 17) return 'Good afternoon,';
    return 'Good evening,';
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()}</Text>
          <Text style={styles.userName}>{user?.name?.split(' ')[0] || 'Guest'} 👋</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn}>
          <Icon name="bell" size={22} color={Colors.text} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <TouchableOpacity style={styles.searchBar} onPress={() => navigation.navigate('Shops')}>
        <Icon name="search" size={18} color={Colors.subText} />
        <Text style={styles.searchText}>Search farms, products...</Text>
      </TouchableOpacity>

      {/* Promo Banner */}
      <View style={styles.promoBanner}>
        <View style={styles.promoContent}>
          <Text style={styles.promoLabel}>Torodo Marketplace</Text>
          <Text style={styles.promoTitle}>Fresh from{'\n'}local farms</Text>
          <TouchableOpacity style={styles.promoBtn} onPress={() => navigation.navigate('Shops')}>
            <Text style={styles.promoBtnText}>Browse Shops →</Text>
          </TouchableOpacity>
        </View>
        <Image source={HERO_IMAGE} style={styles.promoImg} resizeMode="contain" />
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Shops')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          horizontal showsHorizontalScrollIndicator={false}
          data={CATEGORIES}
          keyExtractor={i => i.id}
          contentContainerStyle={styles.catList}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.catItem} onPress={() => navigation.navigate('Shops', { screen: 'VendorsList', params: { category: item.id } })}>
              <View style={[styles.catIcon, { backgroundColor: item.color + '22' }]}>
                <Text style={styles.catEmoji}>{item.icon}</Text>
              </View>
              <Text style={styles.catName}>{item.name}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Featured Shops */}
      {vendors.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Shops</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Shops')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            horizontal showsHorizontalScrollIndicator={false}
            data={vendors.slice(0, 6)}
            keyExtractor={i => i._id}
            contentContainerStyle={styles.vendorList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.vendorCard}
                onPress={() => navigation.navigate('Shops', { screen: 'VendorDetail', params: { vendorId: item._id, vendorName: item.shopName } })}
                activeOpacity={0.85}
              >
                <View style={[styles.vendorLogo, { backgroundColor: (CAT_COLORS[item.categories?.[0]] || Colors.primary) + '22' }]}>
                  {item.logo
                    ? <Image source={{ uri: item.logo }} style={styles.vendorLogoImg} />
                    : <Text style={{ fontSize: 26 }}>🏪</Text>
                  }
                </View>
                <Text style={styles.vendorName} numberOfLines={1}>{item.shopName}</Text>
                {item.location?.city && (
                  <View style={styles.vendorLoc}>
                    <Icon name="map-pin" size={10} color={Colors.subText} />
                    <Text style={styles.vendorLocText}>{item.location.city}</Text>
                  </View>
                )}
                <View style={styles.vendorCats}>
                  {(item.categories || []).slice(0, 2).map(c => (
                    <View key={c} style={[styles.catTag, { backgroundColor: (CAT_COLORS[c] || Colors.primary) + '20' }]}>
                      <Text style={[styles.catTagText, { color: CAT_COLORS[c] || Colors.primary }]}>{c}</Text>
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Featured Products */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Products</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Shops')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator size="small" color={Colors.primary} style={{ padding: 20 }} />
        ) : displayFeatured.length === 0 ? (
          <Text style={styles.emptyText}>No products available yet.</Text>
        ) : (
          <FlatList
            horizontal showsHorizontalScrollIndicator={false}
            data={displayFeatured}
            keyExtractor={i => i._id}
            contentContainerStyle={styles.productList}
            renderItem={({ item }) => {
              const img = getProductImageSource(item);
              return (
                <View style={styles.productCard}>
                  <View style={styles.productImg}>
                    {img
                      ? <Image source={img.source} style={styles.productImgReal} resizeMode="cover" />
                      : <Text style={{ fontSize: 34 }}>📦</Text>
                    }
                    <TouchableOpacity style={styles.addBtn} onPress={() => handleAddToCart(item)}>
                      <Icon name="plus" size={14} color="#fff" />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                  {item.vendor?.shopName && (
                    <Text style={styles.vendorTag} numberOfLines={1}>🏪 {item.vendor.shopName}</Text>
                  )}
                  <Text style={styles.productPrice}>{fmt(item.price)}</Text>
                </View>
              );
            }}
          />
        )}
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  greeting: { fontSize: 14, color: Colors.subText },
  userName: { fontSize: 20, fontWeight: '800', color: '#1A1A1A' },
  notifBtn: { position: 'relative', padding: 8 },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF5E7E' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginHorizontal: 20, marginBottom: 18, borderWidth: 1, borderColor: '#F0F0F0' },
  searchText: { marginLeft: 10, fontSize: 15, color: Colors.subText },
  promoBanner: { backgroundColor: '#111800', borderRadius: 16, marginHorizontal: 20, marginBottom: 22, paddingLeft: 20, paddingVertical: 18, flexDirection: 'row', alignItems: 'flex-end', overflow: 'hidden', minHeight: 130 },
  promoContent: { flex: 1 },
  promoLabel: { fontSize: 10, color: '#76C326', fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4 },
  promoTitle: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 14, lineHeight: 24 },
  promoBtn: { backgroundColor: '#76C326', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, alignSelf: 'flex-start' },
  promoBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  promoImg: { width: 100, height: 130, marginBottom: -18 },
  section: { marginBottom: 22 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A' },
  seeAll: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  catList: { paddingHorizontal: 20, gap: 16 },
  catItem: { alignItems: 'center', width: 64 },
  catIcon: { width: 54, height: 54, borderRadius: 27, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
  catEmoji: { fontSize: 22 },
  catName: { fontSize: 11, color: '#1A1A1A', textAlign: 'center', fontWeight: '500' },
  vendorList: { paddingHorizontal: 20, gap: 12 },
  vendorCard: { width: 140, backgroundColor: '#fff', borderRadius: 14, padding: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
  vendorLogo: { width: 52, height: 52, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  vendorLogoImg: { width: 52, height: 52, borderRadius: 12 },
  vendorName: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  vendorLoc: { flexDirection: 'row', alignItems: 'center', gap: 3, marginBottom: 6 },
  vendorLocText: { fontSize: 11, color: Colors.subText },
  vendorCats: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  catTag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8 },
  catTagText: { fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  productList: { paddingHorizontal: 20, gap: 14 },
  productCard: { width: 150, backgroundColor: '#fff', borderRadius: 12, padding: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6, elevation: 3 },
  productImg: { width: '100%', height: 90, borderRadius: 8, backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center', marginBottom: 8, overflow: 'hidden' },
  productImgReal: { width: '100%', height: '100%', borderRadius: 8 },
  addBtn: { position: 'absolute', bottom: 6, right: 6, width: 26, height: 26, borderRadius: 8, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  productName: { fontSize: 13, fontWeight: '600', color: '#1A1A1A', marginBottom: 2 },
  vendorTag: { fontSize: 11, color: Colors.subText, marginBottom: 4 },
  productPrice: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  emptyText: { textAlign: 'center', color: Colors.subText, padding: 20 },
});

export default HomeScreen;
