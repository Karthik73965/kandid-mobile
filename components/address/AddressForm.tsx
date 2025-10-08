"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "../../store/store";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_CONFIG } from "../../constants/config";
import type { CustomerAddress } from "../../types/models";

interface AddressFormProps {
  edit: boolean;
  addressId: string | null;
}

export default function AddressForm({ edit, addressId }: AddressFormProps) {
  const [addressType, setAddressType] = useState<"Home" | "Work" | "Others">(
    "Home"
  );
  const [formData, setFormData] = useState<CustomerAddress>({
    customerName: "",
    line1: "",
    city: "",
    state: "",
    country: "India",
    postalCode: "",
    nickname: "Home",
    phone: "",
    latitude: 26.87168,
    longitude: 80.92711,
  });

  const [loading, setloading] = useState(false);
  const [loadingData, setloadingData] = useState(false); // Initialize as false
  const router = useRouter();
  const { isAuthenticated, isLoading, token } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    if (isLoading) {
      // Still loading auth state, don't do anything yet
      return;
    }

    if (!isAuthenticated) {
      router.replace("/auth/login");
      return;
    }

    // Auth is complete and user is authenticated
    if (edit && addressId && token) {
      fetchAddress(addressId);
    }
  }, [isLoading, isAuthenticated, token, edit, addressId]);

  // Show loading screen only while auth is being determined
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#FFD700" />
        <Text className="text-white mt-2">Initializing...</Text>
      </View>
    );
  }

  // If not authenticated after loading is complete, show nothing (will redirect)
  if (!isAuthenticated) return null;

  const fetchAddress = async (id: string) => {
    setloadingData(true);
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/address/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data: CustomerAddress = await response.json();
        setFormData(data);
        if (data.nickname === "Home" || data.nickname === "Work") {
          setAddressType(data.nickname);
        } else {
          setAddressType("Others");
        }
      } else if (response.status === 404) {
        Toast.show({
          type: "error",
          text1: "Address not found",
        });
        router.push("/address");
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to load address",
        });
      }
    } catch (error) {
      console.error("Error fetching address:", error);
      Toast.show({
        type: "error",
        text1: "Failed to load address",
      });
    } finally {
      setloadingData(false);
    }
  };

  const handleInputChange = (
    field: keyof CustomerAddress,
    value: string | number
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleUseCurrentLocation = () => {
    Toast.show({
      type: "info",
      text1: "Location feature coming soon",
    });
  };

  const handleSave = async () => {
    if (
      !formData.line1 ||
      !formData.city ||
      !formData.state ||
      !formData.postalCode ||
      !formData.phone
    ) {
      Toast.show({
        type: "error",
        text1: "Please fill in all required fields",
      });
      return;
    }

    if (addressType === "Others" && !formData.nickname) {
      Toast.show({
        type: "error",
        text1: "Please provide a nickname for the address",
      });
      return;
    }

    setloading(true);
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/address/save`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        await AsyncStorage.setItem("address_id", data.id.toString());
        Toast.show({
          type: "success",
          text1: "Address saved successfully!",
        });
        router.back();
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to save address",
        });
      }
    } catch (error) {
      console.error("Error saving address:", error);
      Toast.show({
        type: "error",
        text1: "Failed to save address",
      });
    } finally {
      setloading(false);
    }
  };

  // Show address loading screen only when actually fetching address data
  if (loadingData) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#FFD700" />
        <Text className="text-white mt-2">Loading address...</Text>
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
          <Text className="text-white text-lg font-semibold">
            {edit ? "Edit Address" : "Add Address"}
          </Text>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* Map Placeholder */}
        <View className="h-64 bg-gray-700 justify-center items-center">
          <Text className="text-white mb-4">Map View</Text>
          <TouchableOpacity
            onPress={handleUseCurrentLocation}
            className="bg-yellow-400 px-4 py-2 rounded-full flex-row items-center"
          >
            <Text className="text-black font-semibold mr-2">
              Use current location
            </Text>
            <Text className="text-black">📍</Text>
          </TouchableOpacity>
        </View>

        {/* Form Section */}
        <View className="px-4 py-6 mx-5">
          <Text className="text-white text-lg font-semibold mb-6 border-b border-gray-700 pb-2">
            Add location details:
          </Text>

          <View className="space-y-6">
            {/* Customer Name */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-2">
                Name *
              </Text>
              <TextInput
                value={formData.customerName}
                onChangeText={(text) => handleInputChange("customerName", text)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                placeholder="Enter your name"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Address Line */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-2">
                Address *
              </Text>
              <TextInput
                value={formData.line1}
                onChangeText={(text) => handleInputChange("line1", text)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                placeholder="Enter address"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* City */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-2">
                City *
              </Text>
              <TextInput
                value={formData.city}
                onChangeText={(text) => handleInputChange("city", text)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                placeholder="Enter city"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* State */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-2">
                State *
              </Text>
              <TextInput
                value={formData.state}
                onChangeText={(text) => handleInputChange("state", text)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                placeholder="Enter state"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Postal Code */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-2">
                Postal Code *
              </Text>
              <TextInput
                value={formData.postalCode}
                onChangeText={(text) => handleInputChange("postalCode", text)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                placeholder="Enter postal code"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            {/* Phone */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-2">
                Phone Number *
              </Text>
              <TextInput
                value={formData.phone}
                onChangeText={(text) => handleInputChange("phone", text)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                placeholder="Enter phone number"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
              />
            </View>

            {/* Address Type */}
            <View className="mb-4">
              <Text className="text-gray-300 text-sm font-medium mb-3">
                Address Type
              </Text>
              <View className="flex-row space-x-6">
                {(["Home", "Work", "Others"] as const).map((type) => (
                  <TouchableOpacity
                    key={type}
                    onPress={() => {
                      if (type === "Others") {
                        setAddressType("Others");
                        handleInputChange("nickname", "");
                      } else {
                        setAddressType(type);
                        handleInputChange("nickname", type);
                      }
                    }}
                    className="flex-row items-center mr-6"
                  >
                    <View
                      className={`w-5 h-5 rounded-full border-2 mr-2 justify-center items-center ${
                        addressType === type
                          ? "border-yellow-400 bg-yellow-400"
                          : "border-gray-400"
                      }`}
                    >
                      {addressType === type && (
                        <View className="w-2 h-2 rounded-full bg-black" />
                      )}
                    </View>
                    <Text className="text-white">{type}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {addressType === "Others" && (
                <TextInput
                  value={formData.nickname}
                  onChangeText={(text) => handleInputChange("nickname", text)}
                  className="w-full px-4 py-3 mt-3 bg-gray-800 border border-gray-600 rounded-lg text-white"
                  placeholder="Enter custom address type"
                  placeholderTextColor="#9CA3AF"
                />
              )}
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            onPress={handleSave}
            disabled={loading}
            className={`w-full bg-yellow-400 py-4 rounded-lg mt-8 ${
              loading ? "opacity-50" : ""
            }`}
          >
            <View className="flex-row justify-center items-center">
              {loading && (
                <ActivityIndicator size="small" color="#000" className="mr-2" />
              )}
              <Text className="text-black font-semibold text-lg">
                {loading ? "Saving..." : "Save and move forward"}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
