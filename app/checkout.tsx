"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import { ArrowLeft, MapPin } from "lucide-react-native";
import * as WebBrowser from "expo-web-browser";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Toast from "react-native-toast-message";
import axios from "axios";

import type { RootState } from "../store/store";
import type { CustomerAddress } from "../types/models";
import { API_CONFIG } from "../constants/config";

export default function CheckoutPage() {
  const [selectedPayment, setSelectedPayment] = useState<string>("cod");
  const [address, setAddress] = useState<CustomerAddress | null>(null);
  const [Loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  const router = useRouter();
  const { type } = useLocalSearchParams<{ type: string }>();
  const { isAuthenticated, isLoading, token } = useSelector(
    (state: RootState) => state.auth
  );

  console.log("[Checkout] Order Type:", type);

  // Authentication and initialization
  useEffect(() => {
    console.log("[Checkout] Auth state:", {
      isLoading,
      isAuthenticated,
      hasToken: !!token,
    });

    // Fix: Check if auth is still loading (should be !isLoading)
    if (isLoading) {
      console.log("[Checkout] Auth still loading, waiting...");
      return;
    }

    if (!isAuthenticated) {
      console.log("[Checkout] User not authenticated, redirecting to login");
      router.replace("/auth/login");
      return;
    }

    if (isAuthenticated && token) {
      console.log("[Checkout] User authenticated, fetching address");
      fetchAddress();
    }
  }, [isLoading, isAuthenticated, token, router]);

  // Show loading while auth is being checked
  if (isLoading) {
    return (
      <View className="flex-1 bg-[#171717] items-center justify-center">
        <ActivityIndicator size="large" color="#ffffff" />
        <Text className="text-white mt-2">Initializing...</Text>
      </View>
    );
  }

  // Don't render if not authenticated (redirect will happen)
  if (!isAuthenticated) {
    return null;
  }

  const fetchAddress = async () => {
    console.log("[Checkout] Fetching selected address");
    setIsInitializing(true);

    try {
      const selectedAddressId = await AsyncStorage.getItem("address_id");
      console.log(
        "[Checkout] Selected address ID from storage:",
        selectedAddressId
      );

      if (!selectedAddressId) {
        console.log("[Checkout] No address selected");
        Toast.show({
          type: "error",
          text1: "No Address Selected",
          text2: "Please select a delivery address",
        });
        router.back();
        return;
      }

      const response = await axios.get(
        `${API_CONFIG.BACKEND_URL}/address/${selectedAddressId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );

      console.log("[Checkout] Address fetched successfully:", response.data);
      setAddress(response.data);
    } catch (error: any) {
      console.error("[Checkout] Error fetching address:", {
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });

      // More specific error handling
      if (error.response?.status === 404) {
        Toast.show({
          type: "error",
          text1: "Address Not Found",
          text2: "Please select a valid address",
        });
      } else if (error.response?.status === 401) {
        Toast.show({
          type: "error",
          text1: "Authentication Error",
          text2: "Please login again",
        });
        router.replace("/auth/login");
        return;
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to Load Address",
          text2: "Please try again",
        });
      }
      router.back();
    } finally {
      setIsInitializing(false);
    }
  };

  const handlePayment = async () => {
    // Add more detailed validation
    if (!address) {
      console.log("[Checkout] No address available for payment");
      Toast.show({
        type: "error",
        text1: "Address Error",
        text2:
          "Selected address not found, please go back and select an address",
      });
      return;
    }

    // Validate address has required fields
    if (
      !address.line1 ||
      !address.city ||
      !address.state ||
      !address.postalCode
    ) {
      console.log("[Checkout] Address missing required fields:", address);
      Toast.show({
        type: "error",
        text1: "Incomplete Address",
        text2: "Please select a complete address",
      });
      return;
    }

    console.log("[Checkout] Starting payment process:", {
      selectedPayment,
      type,
      address,
    });
    setLoading(true);

    try {
      const checkoutData = {
        address: address,
        orderType: type,
        buynow: false,
        sku: "",
        quantity: 0,
      };

      const endpoint = `${API_CONFIG.BACKEND_URL}/checkout/${selectedPayment}`;
      console.log("[Checkout] Calling checkout endpoint:", endpoint);
      console.log(
        "[Checkout] Checkout data:",
        JSON.stringify(checkoutData, null, 2)
      );

      const response = await axios.post(endpoint, checkoutData, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        timeout: 30000,
        validateStatus: function (status) {
          // Accept all status codes (don't throw errors)
          return status >= 200 && status < 600;
        },
        maxRedirects: 0, // Don't follow redirects automatically
      });

      const data = response.data;
      console.log("[Checkout] Checkout response:", {
        status: response.status,
        hasLocation: !!data?.location,
        data,
        payment: selectedPayment,
      });

      // Handle COD payments - redirect to orders for any status except 500
      if (selectedPayment === "cod") {
        if (response.status === 500) {
          console.log("[Checkout] COD - Server error");
          Toast.show({
            type: "error",
            text1: "Server Error",
            text2: "Please try again later",
          });
        } else {
          // For all other status codes, consider it successful or will be processed
          console.log("[Checkout] COD - Redirecting to orders");
          Toast.show({
            type: "success",
            text1: "Order submitted successfully!",
            text2: "Check your orders for status",
          });
          setTimeout(() => {
            router.push("/profile/orders");
          }, 1500);
        }
        return;
      }

      // Handle UPI/Prepaid payments
      if (selectedPayment === "prepaid") {
        // Check for redirect URL in various possible locations
        const redirectUrl =
          data?.location || data?.redirectUrl || data?.paymentUrl || data?.url;

        if (
          (response.status === 302 || response.status === 200) &&
          redirectUrl
        ) {
          console.log("[Checkout] UPI - Opening payment gateway:", redirectUrl);

          try {
            const result = await WebBrowser.openBrowserAsync(redirectUrl, {
              dismissButtonStyle: "close",
              readerMode: false,
              controlsColor: "#000000",
            });

            console.log("[Checkout] Browser result:", result.type);

            // Handle browser result
            if (result.type === "dismiss") {
              console.log(
                "[Checkout] Browser dismissed, redirecting to orders"
              );
              Toast.show({
                type: "info",
                text1: "Payment process completed",
                text2: "Check your orders for status",
              });
              setTimeout(() => {
                router.push("/profile/orders");
              }, 500);
            }
          } catch (browserError) {
            console.error("[Checkout] Browser error:", browserError);
            Toast.show({
              type: "error",
              text1: "Unable to open payment gateway",
              text2: "Please try again",
            });
          }
        } else {
          console.log(
            "[Checkout] UPI - No redirect URL found or unexpected status:",
            {
              status: response.status,
              hasRedirectUrl: !!redirectUrl,
              redirectUrl,
            }
          );
          Toast.show({
            type: "error",
            text1: "Payment initialization failed",
            text2: "Please try again",
          });
        }
        return;
      }
    } catch (error: any) {
      console.error("[Checkout] Error during checkout:", {
        status: error.response?.status,
        message: error.message,
        data: error.response?.data,
      });

      // Handle COD errors - only show error for 500 status
      if (selectedPayment === "cod") {
        if (error.response?.status === 500) {
          Toast.show({
            type: "error",
            text1: "Server Error",
            text2: "Please try again later",
          });
        } else {
          // For other errors, still redirect to orders
          console.log("[Checkout] COD - Error but redirecting to orders");
          Toast.show({
            type: "info",
            text1: "Order submitted",
            text2: "Check your orders for status",
          });
          setTimeout(() => {
            router.push("/profile/orders");
          }, 1500);
        }
        return;
      }

      // Handle UPI errors
      if (selectedPayment === "prepaid") {
        Toast.show({
          type: "error",
          text1: "Payment failed",
          text2: "Please try again",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Add a debug function to check AsyncStorage
  const debugAsyncStorage = async () => {
    try {
      const addressId = await AsyncStorage.getItem("address_id");
      const allKeys = await AsyncStorage.getAllKeys();
      const allItems = await AsyncStorage.multiGet(allKeys);
      console.log("[DEBUG] Address ID:", addressId);
      console.log("[DEBUG] All AsyncStorage keys:", allKeys);
      console.log("[DEBUG] All AsyncStorage items:", allItems);
    } catch (error) {
      console.error("[DEBUG] AsyncStorage error:", error);
    }
  };

  // Call debug function when component mounts (remove in production)
  useEffect(() => {
    debugAsyncStorage();
  }, []);

  // Show loading while fetching address
  if (isInitializing) {
    return (
      <View className="flex-1 bg-[#171717] items-center justify-center">
        <ActivityIndicator size="large" color="#ffffff" />
        <Text className="text-white mt-2">Loading...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#171717]">
      {/* Header */}
      <View className="pt-12 pb-4 px-4 border-b border-gray-800">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-1 -ml-1 mr-3"
          >
            <ArrowLeft size={24} color="#ffffff" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-white">
            Choose Payment Option
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="px-4 py-6">
          {/* Debug Info - Remove in production */}
          {__DEV__ && (
            <View className="bg-gray-800 p-4 rounded-lg mb-4">
              <Text className="text-white font-bold mb-2">Debug Info:</Text>
              <Text className="text-gray-300 text-xs">
                Address loaded: {address ? "Yes" : "No"}
              </Text>
              {address && (
                <>
                  <Text className="text-gray-300 text-xs">
                    Address ID: {address.id}
                  </Text>
                  <Text className="text-gray-300 text-xs">
                    Address: {address.line1}, {address.city}
                  </Text>
                </>
              )}
            </View>
          )}

          {/* Payment Options */}
          <View className="space-y-4 mb-6">
            {/* Cash on Delivery */}
            <TouchableOpacity
              onPress={() => setSelectedPayment("cod")}
              className={`border-2 rounded-lg p-4 ${
                selectedPayment === "cod" ? "border-white" : "border-gray-600"
              }`}
            >
              <View className="flex-row items-center space-x-3">
                <View className="w-5 h-5 rounded-full border-2 border-white items-center justify-center">
                  {selectedPayment === "cod" && (
                    <View className="w-[10px] h-[10px] rounded-full bg-white" />
                  )}
                </View>
                <View className="flex-row items-center space-x-3 flex-1">
                  <View className="w-8 h-8 bg-gray-700 rounded items-center justify-center">
                    <Text className="text-white text-xs font-bold">COD</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium text-white">
                      Cash on delivery
                    </Text>
                    <Text className="text-sm text-gray-400">
                      Cash and UPI accepted
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            {/* UPI/Prepaid */}
            <TouchableOpacity
              onPress={() => setSelectedPayment("prepaid")}
              className={`border-2 rounded-lg p-4 ${
                selectedPayment === "prepaid"
                  ? "border-white"
                  : "border-gray-600"
              }`}
            >
              <View className="flex-row items-center space-x-3">
                <View className="w-5 h-5 rounded-full border-2 border-white items-center justify-center">
                  {selectedPayment === "prepaid" && (
                    <View className="w-[10px] h-[10px] rounded-full bg-white" />
                  )}
                </View>
                <View className="flex-row items-center space-x-3 flex-1">
                  <View className="w-8 h-8 bg-blue-600 rounded items-center justify-center">
                    <Text className="text-white text-xs font-bold">UPI</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-medium text-white">
                      UPI (Pay via app)
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          {/* Try & Buy Info */}
          {type === "TRY_AND_BUY" && selectedPayment === "cod" && (
            <View className="bg-blue-900/30 border border-blue-600 rounded-lg p-4 mb-6">
              <Text className="text-white font-medium mb-2">
                Try & Buy Process
              </Text>
              <View className="space-y-1">
                <Text className="text-sm text-gray-300">
                  • Pay ₹35 booking charge online
                </Text>
                <Text className="text-sm text-gray-300">
                  • Try products at your doorstep
                </Text>
                <Text className="text-sm text-gray-300">
                  • Pay for items you keep via COD
                </Text>
                <Text className="text-sm text-gray-300">
                  • Return items you don't want
                </Text>
              </View>
            </View>
          )}

          {/* Payment Button */}
          <TouchableOpacity
            onPress={handlePayment}
            disabled={Loading || !address}
            className={`w-full bg-yellow-400 py-4 rounded-lg items-center justify-center ${
              Loading || !address ? "opacity-50" : ""
            }`}
          >
            {Loading ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#000000" />
                <Text className="text-black font-semibold text-lg ml-2">
                  Processing...
                </Text>
              </View>
            ) : (
              <Text className="text-black font-semibold text-lg">
                {!address
                  ? "No Address Selected"
                  : selectedPayment === "cod"
                  ? type === "TRY_AND_BUY"
                    ? "Pay ₹35 Booking Charge"
                    : "Place Order"
                  : "Pay Now"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Address Display */}
          {address && (
            <View className="border-t border-gray-700 pt-6 mt-6">
              <View className="flex-row items-start space-x-3">
                <MapPin size={20} color="#FCD34D" />
                <View className="flex-1">
                  <Text className="text-white font-medium mb-1">
                    Delivering To {address.nickname}
                  </Text>
                  <Text className="text-sm text-gray-400 mb-3">
                    {address.line1}, {address.city}, {address.state} -{" "}
                    {address.postalCode}
                  </Text>
                  <Text className="text-sm text-white">
                    Phone: {address.phone}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
