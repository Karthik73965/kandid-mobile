"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";
import { Picker } from "@react-native-picker/picker";
import { Trash2, ChevronDown, Home } from "lucide-react-native";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

import type { RootState } from "../store/store";
import type { CartProduct, CustomerAddress } from "../types/models.ts";
import SwipeCheckoutSlider from "../components/cart/SwipeCheckoutSlider";
import { API_CONFIG } from "../constants/config";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartProduct[]>([]);
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    null
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [deliveryOption, setDeliveryOption] = useState<
    "REGULAR" | "TRY_AND_BUY"
  >("REGULAR");
  const [cartLoading, setCartLoading] = useState(false);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());

  const router = useRouter();
  const {
    isAuthenticated,
    isLoading: authLoading,
    token,
  } = useSelector((state: RootState) => state.auth);

  // Authentication and data fetching logic
  useEffect(() => {
    console.log("[CartPage] useEffect triggered:", {
      authLoading,
      isAuthenticated,
      hasToken: !!token,
    });

    // Wait for auth to finish loading
    if (authLoading) {
      console.log("[CartPage] Auth still loading, waiting...");
      return;
    }

    // Redirect if not authenticated
    if (!isAuthenticated) {
      console.log("[CartPage] User not authenticated, redirecting to login");
      router.replace("/auth/login");
      return;
    }

    // Fetch data if authenticated
    if (isAuthenticated && token) {
      console.log("[CartPage] User authenticated, fetching cart and addresses");
      fetchCartItems();
      fetchAddresses();
    }
  }, [authLoading, isAuthenticated, token, router]);

  // Show loading while auth is being checked
  if (authLoading) {
    console.log("[CartPage] Rendering auth loading screen");
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#ffffff" />
        <Text className="text-white mt-2">Initializing...</Text>
      </View>
    );
  }

  // Don't render anything if not authenticated (redirect will happen)
  if (!isAuthenticated) {
    console.log("[CartPage] Not authenticated, returning null");
    return null;
  }

  const fetchCartItems = async () => {
    console.log("[CartPage] Starting to fetch cart items");
    setCartLoading(true);

    try {
      const response = await axios.get(`${API_CONFIG.BACKEND_URL}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });

      console.log("[CartPage] Cart API response:", response.status);
      const data = response.data;
      const items = Array.isArray(data)
        ? data
        : data.items || data.cart_items || [];

      console.log("[CartPage] Cart items loaded:", items.length, "items");
      setCartItems(items);
    } catch (error: any) {
      if (error.response?.status === 404) {
        console.log("[CartPage] No cart found (404), setting empty cart");
        setCartItems([]);
      } else {
        console.error("[CartPage] Error fetching cart:", {
          status: error.response?.status,
          message: error.message,
          url: error.config?.url,
        });
        Toast.show({
          type: "error",
          text1: "Failed to Load Cart",
          text2: "Please try again",
        });
      }
    } finally {
      console.log("[CartPage] Cart loading finished");
      setCartLoading(false);
    }
  };

  const fetchAddresses = async () => {
    console.log("[CartPage] Starting to fetch addresses");

    try {
      const response = await axios.get(`${API_CONFIG.BACKEND_URL}/address`, {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000,
      });

      console.log("[CartPage] Addresses API response:", response.status);
      const data = response.data;
      const addressList = Array.isArray(data) ? data : [];

      console.log(
        "[CartPage] Addresses loaded:",
        addressList.length,
        "addresses"
      );
      setAddresses(addressList);

      if (addressList.length > 0) {
        const savedAddressId = await AsyncStorage.getItem("address_id");
        console.log(
          "[CartPage] Saved address ID from storage:",
          savedAddressId
        );

        if (savedAddressId) {
          const addressId = Number(savedAddressId);
          const foundAddress = addressList.find(
            (addr) => addr.id === addressId
          );
          if (foundAddress) {
            console.log(
              "[CartPage] Using saved address:",
              foundAddress.nickname
            );
            setSelectedAddressId(addressId);
          } else {
            console.log(
              "[CartPage] Saved address not found, using first address"
            );
            setSelectedAddressId(addressList[0].id!);
          }
        } else {
          console.log("[CartPage] No saved address, using first address");
          setSelectedAddressId(addressList[0].id!);
        }
      } else {
        console.log("[CartPage] No addresses found");
      }
    } catch (error: any) {
      console.error("[CartPage] Error fetching addresses:", {
        status: error.response?.status,
        message: error.message,
        url: error.config?.url,
      });
      Toast.show({
        type: "error",
        text1: "Failed to Load Addresses",
        text2: "Please check your connection",
      });
    }
  };

  const handleQuantityChange = async (
    item: CartProduct,
    newQuantity: number
  ) => {
    if (newQuantity < 1) {
      console.log("[CartPage] Invalid quantity:", newQuantity);
      return;
    }

    console.log(
      "[CartPage] Updating quantity for item:",
      item.sku,
      "to:",
      newQuantity
    );
    setUpdatingItems((prev) => new Set(prev).add(item.sku));

    try {
      const updatedItem = { ...item, quantity: newQuantity };

      await axios.put(`${API_CONFIG.BACKEND_URL}/cart/edit`, updatedItem, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      console.log("[CartPage] Quantity updated successfully");
      setCartItems((prev) =>
        prev.map((cartItem) =>
          cartItem.sku === item.sku
            ? { ...cartItem, quantity: newQuantity }
            : cartItem
        )
      );

      Toast.show({
        type: "success",
        text1: "Quantity Updated",
      });
    } catch (error: any) {
      console.error("[CartPage] Error updating quantity:", {
        status: error.response?.status,
        message: error.message,
        item: item.sku,
      });
      Toast.show({
        type: "error",
        text1: "Failed to Update Quantity",
        text2: "Please try again",
      });
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(item.sku);
        return newSet;
      });
    }
  };

  const handleRemoveItem = async (item: CartProduct) => {
    console.log("[CartPage] Removing item:", item.sku);
    setUpdatingItems((prev) => new Set(prev).add(item.sku));

    try {
      const response = await axios.delete(
        `${API_CONFIG.BACKEND_URL}/cart/remove`,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          data: item,
          timeout: 10000,
        }
      );

      console.log("[CartPage] Item removed successfully");
      setCartItems((prev) =>
        prev.filter((cartItem) => cartItem.sku !== item.sku)
      );

      const remainingItems = response.data;
      const itemCount = Array.isArray(remainingItems)
        ? remainingItems.length
        : 0;
      await AsyncStorage.setItem("cart_item_count", itemCount.toString());
      console.log("[CartPage] Updated cart count in storage:", itemCount);

      Toast.show({
        type: "success",
        text1: "Item Removed",
      });
    } catch (error: any) {
      console.error("[CartPage] Error removing item:", {
        status: error.response?.status,
        message: error.message,
        item: item.sku,
      });
      Toast.show({
        type: "error",
        text1: "Failed to Remove Item",
        text2: "Please try again",
      });
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(item.sku);
        return newSet;
      });
    }
  };

  const handleSizeChange = async (item: CartProduct, newSize: string) => {
    console.log("[CartPage] Changing size for item:", item.sku, "to:", newSize);

    const sizeValue = newSize.split(": ")[1];
    const newSku = item.sku
      .substring(0, item.sku.lastIndexOf("-"))
      .concat(`-${sizeValue}`);
    console.log("[CartPage] New SKU:", newSku);

    setUpdatingItems((prev) => new Set(prev).add(item.sku));

    try {
      const updatedItem = { ...item, sku: newSku };

      await axios.put(`${API_CONFIG.BACKEND_URL}/cart/edit`, updatedItem, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        timeout: 10000,
      });

      console.log("[CartPage] Size updated successfully");
      setCartItems((prev) =>
        prev.map((cartItem) =>
          cartItem.sku === item.sku ? { ...cartItem, sku: newSku } : cartItem
        )
      );

      Toast.show({
        type: "success",
        text1: "Size Updated",
      });
    } catch (error: any) {
      console.error("[CartPage] Error updating size:", {
        status: error.response?.status,
        message: error.message,
        oldSku: item.sku,
        newSku: newSku,
      });
      Toast.show({
        type: "error",
        text1: "Failed to Update Size",
        text2: "Please try again",
      });
    } finally {
      setUpdatingItems((prev) => {
        const newSet = new Set(prev);
        newSet.delete(item.sku);
        return newSet;
      });
    }
  };

  const handleCheckout = async () => {
    console.log("[CartPage] Starting checkout process");

    if (!selectedAddressId) {
      console.log("[CartPage] No address selected");
      Toast.show({
        type: "error",
        text1: "Please select a delivery address",
      });
      return;
    }

    const selectedAddress = addresses.find(
      (addr) => addr.id === selectedAddressId
    );
    if (!selectedAddress) {
      console.log("[CartPage] Selected address not found:", selectedAddressId);
      Toast.show({
        type: "error",
        text1: "Selected address not found",
      });
      return;
    }

    console.log("[CartPage] Checkout with delivery option:", deliveryOption);
    console.log("[CartPage] Selected address:", selectedAddress.nickname);

    await AsyncStorage.setItem("cart_item_count", "0");

    if (deliveryOption === "TRY_AND_BUY") {
      router.push("/checkout?type=TRY_AND_BUY");
    } else {
      router.push("/checkout?type=REGULAR");
    }
  };

  const handleAddAddress = () => {
    console.log("[CartPage] Navigating to add address");
    router.push("/address/add");
  };

  const setAddress = async (id: string) => {
    console.log("[CartPage] Saving selected address to storage:", id);
    await AsyncStorage.setItem("address_id", id);
  };

  // Calculate totals
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.sellingPrice * item.quantity,
    0
  );
  const originalTotal = cartItems.reduce(
    (sum, item) => sum + item.mrp * item.quantity,
    0
  );
  const savings = originalTotal - subtotal;
  const deliveryCharges = deliveryOption === "REGULAR" ? 30 : 0;
  const handling = 9.99;
  const tax = Math.round(subtotal * 0.18 * 100) / 100;
  const beforeTaxSubTotal = subtotal - tax;
  const total = subtotal + deliveryCharges;
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  console.log("[CartPage] Cart totals:", {
    subtotal: subtotal.toFixed(2),
    originalTotal: originalTotal.toFixed(2),
    savings: savings.toFixed(2),
    total: total.toFixed(2),
    totalItems,
    deliveryOption,
  });

  // Show loading while cart data is being fetched
  if (cartLoading) {
    console.log("[CartPage] Rendering cart loading screen");
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#ffffff" />
        <Text className="text-white mt-2">Loading cart...</Text>
      </View>
    );
  }

  // Show empty cart state
  if (cartItems.length === 0) {
    console.log("[CartPage] Rendering empty cart screen");
    return (
      <View className="flex-1 items-center justify-center px-4">
        <View className="items-center">
          <View className="w-20 h-20 bg-gray-800 rounded-full items-center justify-center mb-4">
            <Home size={40} color="#6B7280" />
          </View>
          <Text className="text-xl font-semibold mb-2 text-white">
            Your cart is empty
          </Text>
          <Text className="text-gray-400 mb-6 text-center">
            Add some items to get started
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/home")}
            className="bg-[#FFF100] px-6 py-3 rounded-lg"
          >
            <Text className="text-black font-semibold">Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  console.log(
    "[CartPage] Rendering main cart content with",
    cartItems.length,
    "items"
  );

  return (
    <View className="flex-1 bg-[#171717]">
      <ScrollView className="flex-1 pt-12" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-3 pb-32">
          {/* Address Selection */}
          <View
            className={`flex-row items-center mb-6 bg-[#1E1E1E] px-4 py-4 ${
              isDropdownOpen ? "rounded-t-xl" : "rounded-xl"
            }`}
          >
            <View className="flex-row items-center w-fit space-x-2 border-r-2 border-gray-600 pr-2">
              <Text className="text-white text-base">Address</Text>
            </View>
            <View className="flex-1 justify-between items-center">
              {addresses.length > 0 ? (
                <TouchableOpacity
                  onPress={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="w-full pl-2 flex-row items-center"
                >
                  <Text className="text-white">
                    {addresses.find((addr) => addr.id === selectedAddressId)
                      ?.nickname || "Home"}
                  </Text>
                  <Text className="text-gray-500 flex-1" numberOfLines={1}>
                    {" - "}
                    {
                      addresses.find((addr) => addr.id === selectedAddressId)
                        ?.line1
                    }
                  </Text>
                  <ChevronDown size={16} color="#6B7280" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={handleAddAddress}
                  className="w-full pl-2"
                >
                  <Text className="text-gray-500 text-sm">
                    Please Add A Delivery Address
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity onPress={handleAddAddress}>
              <Text className="text-green-400 font-semibold">ADD</Text>
            </TouchableOpacity>
          </View>

          {/* Address Dropdown */}
          {isDropdownOpen && (
            <View className="absolute top-[70px] left-4 right-4 bg-[#171717] border border-gray-600 rounded-b-xl shadow-lg z-50">
              {addresses.map((address) => (
                <TouchableOpacity
                  key={address.id}
                  onPress={() => {
                    setSelectedAddressId(address.id!);
                    setAddress(address.id!.toString());
                    setIsDropdownOpen(false);
                  }}
                  className="px-3 py-2 border-b border-gray-700 last:border-b-0"
                >
                  <Text className="text-white">{address.nickname}</Text>
                  <Text className="text-gray-500 text-sm">
                    - {address.line1}, {address.city}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Total Items */}
          <View className="border border-gray-600 rounded-lg p-3 mb-6">
            <Text className="text-white font-medium text-center">
              Total Items ({totalItems})
            </Text>
          </View>

          {/* Cart Items */}
          <View className="space-y-3 mb-6">
            {cartItems.map((item: CartProduct) => {
              const isUpdating = updatingItems.has(item.sku);
              const isOutOfStock = item.availableStock === 0;

              return (
                <View
                  key={item.sku}
                  className="flex-row items-start space-x-3 relative"
                >
                  {isUpdating && (
                    <View className="absolute inset-0 bg-black/50 items-center justify-center z-10 rounded-lg">
                      <ActivityIndicator size="small" color="#ffffff" />
                    </View>
                  )}

                  <TouchableOpacity
                    onPress={() => router.push(`/product/${item.productCode}`)}
                  >
                    <Image
                      source={{
                        uri:
                          item.visuals[0]?.dataURL ||
                          "/placeholder.svg?height=150&width=100",
                      }}
                      className="w-[100px] h-[150px] rounded-lg"
                      resizeMode="cover"
                    />
                    {isOutOfStock && (
                      <View className="absolute inset-0 bg-white/50 rounded-lg" />
                    )}
                  </TouchableOpacity>

                  <View className="flex-1">
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1">
                        <Text
                          className={`text-sm text-gray-400 mb-1 ${
                            isOutOfStock ? "opacity-50" : ""
                          }`}
                        >
                          {item.brand}
                        </Text>
                        <Text
                          className={`text-white font-medium mb-3 ${
                            isOutOfStock ? "opacity-50" : ""
                          }`}
                        >
                          {item.name}
                        </Text>
                        <Text className="text-white">
                          qty :{item.quantity} ---- {item.sku.split("-").pop()}
                        </Text>
                        {isOutOfStock ? (
                          <Text className="text-red-700 text-lg font-bold mb-3">
                            Out of Stock
                          </Text>
                        ) : (
                          <View className="flex-row gap-5 mb-3">
                            {/* Quantity Selector */}
                            <View className="relative">
                              <Picker
                                selectedValue={item.quantity}
                                onValueChange={(value) =>
                                  handleQuantityChange(item, value)
                                }
                                style={{
                                  backgroundColor: "#374151",
                                  color:"#ffffff",
                                  width: 80,
                                  height: 35,
                                }}
                                enabled={!isUpdating}
                              >
                                {Array.from(
                                  { length: Math.min(10, item.availableStock) },
                                  (_, i) => i + 1
                                ).map((qty) => (
                                  <Picker.Item
                                    key={qty}
                                    label={`Qty: ${qty}`}
                                    value={qty}
                                  />
                                ))}
                              </Picker>
                            </View>

                            {/* Size Selector */}
                            <View className="relative">
                              <Picker
                                selectedValue={`Size: ${item.sku
                                  .split("-")
                                  .pop()}`}
                                onValueChange={(value) =>
                                  handleSizeChange(item, value)
                                }
                                style={{
                                  backgroundColor: "#374151",
                                  color: "#ffffff",
                                  width: 100,
                                  height: 35,
                                }}
                                enabled={!isUpdating}
                              >
                                {item.similarSizes.map((size, index) => (
                                  <Picker.Item
                                    key={index}
                                    label={`Size: ${size.sku.split("-").pop()}`}
                                    value={`Size: ${size.sku.split("-").pop()}`}
                                  />
                                ))}
                              </Picker>
                            </View>
                          </View>
                        )}

                        {/* Price */}
                        <View className="flex-row items-center space-x-2">
                          <Text className="text-sm text-gray-400 line-through">
                            ₹{item.mrp}
                          </Text>
                          <Text
                            className={`text-white font-bold text-lg ${
                              isOutOfStock ? "opacity-60" : ""
                            }`}
                          >
                            ₹{item.sellingPrice}
                          </Text>
                        </View>
                      </View>

                      {/* Delete Button */}
                      <TouchableOpacity
                        onPress={() => handleRemoveItem(item)}
                        disabled={isUpdating}
                        className="p-1"
                      >
                        <Trash2
                          size={20}
                          color={isUpdating ? "#6B7280" : "#9CA3AF"}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>

          {/* Divider */}
          <View className="w-full h-[1px] bg-white/60 mb-6" />

          {/* Delivery Options */}
          <View className="mb-6">
            <Text className="text-white font-medium mb-4">
              Delivery Options
            </Text>

            {/* Standard Delivery */}
            <View className="mb-4">
              <TouchableOpacity
                onPress={() => setDeliveryOption("REGULAR")}
                className="flex-row items-start"
              >
                <View className="w-5 h-5 rounded-full border-2 border-white mr-3 mt-1 items-center justify-center">
                  {deliveryOption === "REGULAR" && (
                    <View className="w-[10px] h-[10px] rounded-full bg-white" />
                  )}
                </View>
                <View className="flex-1">
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-white font-medium">
                      Standard Delivery
                    </Text>
                    <Text className="text-green-400 text-sm font-medium">
                      +₹30
                    </Text>
                  </View>
                  <Text className="text-sm text-gray-400">
                    • Delivery within 3-5 business days
                  </Text>
                  <Text className="text-sm text-gray-400">
                    • Exchange/returns allowed up to 7 days
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Try & Buy */}
            <View className="mb-4">
              <TouchableOpacity
                onPress={() => setDeliveryOption("TRY_AND_BUY")}
                className="flex-row items-start"
              >
                <View className="w-5 h-5 rounded-full border-2 border-white mr-3 mt-1 items-center justify-center">
                  {deliveryOption === "TRY_AND_BUY" && (
                    <View className="w-[10px] h-[10px] rounded-full bg-white" />
                  )}
                </View>
                <View className="flex-1">
                  <View className="flex-row justify-between items-center mb-2">
                    <Text className="text-white font-medium">Try & Buy</Text>
                    <Text className="text-green-400 text-sm font-medium">
                      FREE
                    </Text>
                  </View>
                  <Text className="text-sm text-gray-400">
                    • Try before you buy
                  </Text>
                  <Text className="text-sm text-gray-400">
                    • Available in select cities
                  </Text>
                  <Text className="text-sm text-gray-400">
                    • Pay only for what you keep
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Savings */}
          <View className="mb-6">
            <Text className="text-green-400 font-medium">
              Your Total savings: ₹{savings.toFixed(2)}
            </Text>
          </View>

          {/* Order Summary */}
          <View>
            <Text className="text-white font-medium mb-4">Order Summary</Text>
            <View className="space-y-3">
              <View className="flex-row justify-between">
                <Text className="text-gray-300">Subtotal</Text>
                <Text className="text-gray-300">
                  ₹{beforeTaxSubTotal.toFixed(2)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-300">Delivery Charges</Text>
                <Text className="text-gray-300">
                  ₹{deliveryCharges.toFixed(2)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-300">Handling</Text>
                <View className="flex-row">
                  <Text className="text-gray-300 line-through">
                    ₹{handling.toFixed(2)}
                  </Text>
                  <Text className="text-green-400 ml-1">FREE</Text>
                </View>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-300">Tax</Text>
                <Text className="text-gray-300">₹{tax.toFixed(2)}</Text>
              </View>
              <View className="border-t border-gray-700 pt-3">
                <View className="flex-row justify-between">
                  <Text className="text-white font-semibold text-lg">
                    Total
                  </Text>
                  <Text className="text-white font-semibold text-lg">
                    ₹{total.toFixed(2)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Swipe to Checkout */}
      <SwipeCheckoutSlider onCheckout={handleCheckout} amt={total} />
    </View>
  );
}
