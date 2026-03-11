import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Feather';

import { setCredentials } from '../store/slices/authSlice';
import { Colors } from '../constants/Colors';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main Screens
import HomeScreen from '../screens/main/HomeScreen';
import VendorsScreen from '../screens/main/VendorsScreen';
import VendorDetailScreen from '../screens/main/VendorDetailScreen';
import CartScreen from '../screens/main/CartScreen';
import OrdersScreen from '../screens/main/OrdersScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home: 'home',
  Shops: 'store',
  Products: 'grid',
  Cart: 'shopping-bag',
  Orders: 'file-text',
  Profile: 'user',
};

const CartTabIcon = ({ color, size, cartCount }) => (
  <View>
    <Icon name="shopping-bag" size={size} color={color} />
    {cartCount > 0 && (
      <View style={badgeStyles.badge}>
        <Text style={badgeStyles.badgeText}>{cartCount > 9 ? '9+' : cartCount}</Text>
      </View>
    )}
  </View>
);

// Shops stack: Vendors list + Vendor detail
const ShopsStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: Colors.dark, elevation: 0, shadowOpacity: 0 },
      headerTitleStyle: { color: '#fff', fontWeight: '700', fontSize: 18 },
      headerTintColor: '#76C326',
    }}
  >
    <Stack.Screen name="VendorsList" component={VendorsScreen} options={{ title: 'Shops & Farms' }} />
    <Stack.Screen
      name="VendorDetail"
      component={VendorDetailScreen}
      options={({ route }) => ({ title: route.params?.vendorName || 'Shop' })}
    />
  </Stack.Navigator>
);

const MainTabs = () => {
  const cartCount = useSelector(state =>
    (state.cart?.items || []).reduce((sum, item) => sum + item.quantity, 0)
  );

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Cart') {
            return <CartTabIcon color={color} size={size} cartCount={cartCount} />;
          }
          const iconName = TAB_ICONS[route.name] || 'circle';
          // Fallback: 'store' may not exist in all Feather versions — use 'shopping-cart'
          return <Icon name={iconName === 'store' ? 'shopping-cart' : iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: '#AABAA0',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 2 },
        tabBarStyle: {
          backgroundColor: Colors.surface || '#fff',
          borderTopWidth: 0,
          elevation: 16,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          height: 65,
          paddingBottom: 10,
          paddingTop: 8,
        },
        headerStyle: { backgroundColor: Colors.dark, elevation: 0, shadowOpacity: 0 },
        headerTitleStyle: { color: '#FFFFFF', fontWeight: '700', fontSize: 18 },
        headerTintColor: '#FFFFFF',
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home', headerShown: false }} />
      <Tab.Screen name="Shops" component={ShopsStack} options={{ title: 'Shops', headerShown: false }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ title: 'Cart' }} />
      <Tab.Screen name="Orders" component={OrdersScreen} options={{ title: 'My Orders' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
};

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(state => state.auth);

  useEffect(() => {
    const checkStoredCredentials = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        const user = await AsyncStorage.getItem('user');
        if (token && user) {
          dispatch(setCredentials({ token, user: JSON.parse(user) }));
        }
      } catch (error) {
        console.error('Error checking stored credentials:', error);
      }
    };
    checkStoredCredentials();
  }, [dispatch]);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="Main" component={MainTabs} />
      ) : (
        <Stack.Screen name="Auth" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

const badgeStyles = StyleSheet.create({
  badge: {
    position: 'absolute', top: -4, right: -8,
    backgroundColor: Colors.accentOrange,
    borderRadius: 9, minWidth: 18, height: 18,
    justifyContent: 'center', alignItems: 'center', paddingHorizontal: 3,
  },
  badgeText: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
});

export default AppNavigator;
