import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, ActivityIndicator, RefreshControl, Image
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/Feather';
import { fetchVendors } from '../../store/slices/vendorSlice';
import { Colors } from '../../constants/Colors';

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

const CAT_COLORS = {
  dairy: '#64CFF6', vegetables: '#82D173', fruits: '#FFD93D', poultry: '#F7A655',
  fish: '#A97CFF', meat: '#FF5E7E', grains: '#F7A655', spices: '#F7A655',
};

const VendorsScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { vendors, loading } = useSelector(s => s.vendors);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const load = (cat) => {
    const params = {};
    if (cat !== 'all') params.category = cat;
    if (search) params.search = search;
    dispatch(fetchVendors(params));
  };

  useEffect(() => { load(activeCategory); }, [activeCategory]);

  const onRefresh = async () => {
    setRefreshing(true);
    await dispatch(fetchVendors(activeCategory !== 'all' ? { category: activeCategory } : {}));
    setRefreshing(false);
  };

  const handleSearch = () => load(activeCategory);

  const renderVendor = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('VendorDetail', { vendorId: item._id, vendorName: item.shopName })}
      activeOpacity={0.85}
    >
      <View style={styles.cardHeader}>
        {item.logo ? (
          <Image source={{ uri: item.logo }} style={styles.logo} />
        ) : (
          <View style={[styles.logoPlaceholder, { backgroundColor: CAT_COLORS[item.categories?.[0]] || Colors.primary + '20' }]}>
            <Text style={styles.logoEmoji}>🏪</Text>
          </View>
        )}
        <View style={styles.shopInfo}>
          <Text style={styles.shopName} numberOfLines={1}>{item.shopName}</Text>
          {item.location?.city && (
            <View style={styles.locationRow}>
              <Icon name="map-pin" size={11} color={Colors.subText} />
              <Text style={styles.locationText}>{item.location.city}</Text>
            </View>
          )}
          {item.rating?.count > 0 && (
            <View style={styles.ratingRow}>
              <Icon name="star" size={11} color="#FFD93D" />
              <Text style={styles.ratingText}>{item.rating.average.toFixed(1)} ({item.rating.count})</Text>
            </View>
          )}
        </View>
      </View>

      {item.description ? (
        <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
      ) : null}

      <View style={styles.categories}>
        {(item.categories || []).slice(0, 4).map(cat => (
          <View key={cat} style={[styles.catBadge, { backgroundColor: (CAT_COLORS[cat] || Colors.primary) + '20' }]}>
            <Text style={[styles.catText, { color: CAT_COLORS[cat] || Colors.primary }]}>{cat}</Text>
          </View>
        ))}
        {(item.categories || []).length > 4 && (
          <Text style={styles.moreCats}>+{item.categories.length - 4} more</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Icon name="search" size={16} color={Colors.subText} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search farms & shops..."
            placeholderTextColor={Colors.subText}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => { setSearch(''); load(activeCategory); }}>
              <Icon name="x" size={14} color={Colors.subText} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Icon name="search" size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Category filter */}
      <FlatList
        horizontal
        data={CATEGORIES}
        keyExtractor={i => i.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.catBtn, activeCategory === item.id && styles.catBtnActive]}
            onPress={() => setActiveCategory(item.id)}
          >
            <Text style={[styles.catBtnText, activeCategory === item.id && styles.catBtnTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {/* Vendor list */}
      {loading && !refreshing ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={vendors}
          keyExtractor={item => item._id}
          renderItem={renderVendor}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🏪</Text>
              <Text style={styles.emptyTitle}>No shops found</Text>
              <Text style={styles.emptySub}>Try a different category or search term</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 16, paddingBottom: 8 },
  searchBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: '#F0F0F0' },
  searchInput: { flex: 1, fontSize: 14, color: '#1A1A1A', padding: 0 },
  searchBtn: { width: 42, height: 42, backgroundColor: Colors.primary, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  catList: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  catBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: '#E8E8E8' },
  catBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catBtnText: { fontSize: 13, fontWeight: '500', color: Colors.subText },
  catBtnTextActive: { color: '#fff', fontWeight: '700' },
  list: { padding: 16, gap: 14, paddingTop: 4 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: 'row', gap: 12, marginBottom: 10 },
  logo: { width: 56, height: 56, borderRadius: 12 },
  logoPlaceholder: { width: 56, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  logoEmoji: { fontSize: 26 },
  shopInfo: { flex: 1, justifyContent: 'center' },
  shopName: { fontSize: 16, fontWeight: '700', color: '#1A1A1A', marginBottom: 4 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  locationText: { fontSize: 12, color: Colors.subText },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 12, color: Colors.subText },
  description: { fontSize: 13, color: Colors.subText, lineHeight: 18, marginBottom: 10 },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  catText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  moreCats: { fontSize: 11, color: Colors.subText, alignSelf: 'center' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: '#1A1A1A', marginBottom: 6 },
  emptySub: { fontSize: 13, color: Colors.subText },
});

export default VendorsScreen;
