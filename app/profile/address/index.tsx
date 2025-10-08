"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
} from "react-native";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_CONFIG } from "../../../constants/config";
import type { CustomerAddress } from "../../../types/models";

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [loading, setLoading] = useState(true); // Fixed: renamed from Loading to loading for consistency
  const [showRemoveModal, setShowRemoveModal] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const router = useRouter();
  const { isAuthenticated, isLoading, token } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    // Fixed: Proper logic for handling authentication and loading states
    if (!isLoading) {
      // Wait for auth loading to complete
      if (!isAuthenticated) {
        router.replace("/auth/login");
      } else if (token) {
        fetchAddresses();
      }
    }
  }, [isLoading, isAuthenticated, token, router]);

  // Show loading while auth is being determined
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#FFD700" />
        <Text className="text-white mt-2">Initializing...</Text>
      </View>
    );
  }

  // Redirect if not authenticated (this will be handled by useEffect, but added as safety)
  if (!isAuthenticated) return null;

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/address`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setAddresses(Array.isArray(data) ? data : []);
      } else if (response.status === 404) {
        setAddresses([]);
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to load addresses",
        });
      }
    } catch (error) {
      console.error("Error fetching addresses:", error);
      Toast.show({
        type: "error",
        text1: "Failed to load addresses",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddAddress = () => {
    router.push("/profile/address/add");
  };

  const handleEditAddress = (addressId: number) => {
    router.push(`/profile/address/edit?id=${addressId}`);
  };

  const confirmRemoveAddress = async (addressId: number) => {
    setIsDeleting(true);
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/address/delete`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: addressId }),
      });

      if (response.ok) {
        setAddresses((prev) => prev.filter((addr) => addr.id !== addressId));
        await AsyncStorage.removeItem("address_id");
        Toast.show({
          type: "success",
          text1: "Address removed successfully!",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to remove address",
        });
      }
    } catch (error) {
      console.error("Error removing address:", error);
      Toast.show({
        type: "error",
        text1: "Failed to remove address",
      });
    } finally {
      setIsDeleting(false);
      setShowRemoveModal(null);
    }
  };

  const formatAddress = (address: CustomerAddress) => {
    const parts = [
      address.line1,
      address.city,
      address.state,
      address.country,
      address.postalCode,
    ].filter(Boolean);
    return parts.join(", ");
  };

  // Show loading state while fetching addresses
  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#FFD700" />
        <Text className="text-white mt-2">Loading addresses...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Header */}
      <View className="bg-black border-b border-gray-800 px-4 py-3 pt-12">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Text className="text-white text-lg">←</Text>
          </TouchableOpacity>
          <Text className="text-white text-lg font-semibold">Addresses</Text>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Add Address Button */}
        <TouchableOpacity
          onPress={handleAddAddress}
          className="w-full flex-row items-center justify-start pl-10 bg-gray-800 py-4 rounded-lg mb-6"
        >
          <Text className="text-green-500 text-lg mr-2">+</Text>
          <Text className="text-green-500 font-semibold">Add Address</Text>
        </TouchableOpacity>

        {/* Address List */}
        {addresses.length === 0 ? (
          <View className="items-center py-12">
            <Text className="text-gray-400 text-lg">No addresses found</Text>
            <Text className="text-gray-500 text-sm mt-2">
              Add your first address to get started
            </Text>
          </View>
        ) : (
          <View>
            {addresses.map((address) => (
              <View key={address.id} className="mb-4">
                <View className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  {/* Address Type */}
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-white text-lg font-semibold">
                      {address.nickname || "Address"}
                    </Text>
                  </View>

                  {/* Address Details */}
                  <Text className="text-gray-300 text-sm leading-relaxed mb-2">
                    {formatAddress(address)}
                  </Text>
                  <Text className="text-gray-400 text-xs">
                    Phone: {address.phone}
                  </Text>
                </View>

                {/* Action Buttons */}
                <View className="flex-row space-x-3 px-3 mt-3">
                  <TouchableOpacity
                    onPress={() => handleEditAddress(address.id!)}
                    className="bg-yellow-400 px-6 py-2 rounded-lg"
                  >
                    <Text className="text-black font-semibold">Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setShowRemoveModal(address.id!)}
                    className="bg-gray-600 px-6 py-2 rounded-lg"
                  >
                    <Text className="text-white font-semibold">Remove</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Remove Confirmation Modal */}
      <Modal
        visible={showRemoveModal !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRemoveModal(null)}
      >
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-gray-800 rounded-lg p-6 w-full max-w-sm">
            <Text className="text-white text-lg font-semibold mb-4">
              Remove Address
            </Text>
            <Text className="text-gray-300 mb-6">
              Are you sure you want to remove this address? This action cannot
              be undone.
            </Text>
            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => setShowRemoveModal(null)}
                disabled={isDeleting}
                className="flex-1 bg-gray-600 py-3 rounded-lg"
              >
                <Text className="text-white text-center font-semibold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => confirmRemoveAddress(showRemoveModal!)}
                disabled={isDeleting}
                className="flex-1 bg-red-600 py-3 rounded-lg"
              >
                <View className="flex-row justify-center items-center">
                  {isDeleting && (
                    <ActivityIndicator
                      size="small"
                      color="#fff"
                      className="mr-2"
                    />
                  )}
                  <Text className="text-white text-center font-semibold">
                    {isDeleting ? "Removing..." : "Remove"}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
