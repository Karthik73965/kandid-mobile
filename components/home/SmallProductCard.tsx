"use client";

import { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { Heart, Loader2 } from "lucide-react-native";
import { useAppSelector } from "../../hooks/hooks";
import { useRouter } from "expo-router";
import Toast from "react-native-toast-message";
import { API_CONFIG } from "../../constants/config";

interface Product {
  code: string;
  gender: string;
  inWishlist: boolean;
  name: string;
  visuals: Array<{
    id: number;
    type: string;
    dataURL: string;
  }>;
  brand: string | { displayName: string };
  sellingPrice: number;
  mrp: number;
}

export function SmallProductCard(product: Product) {
  const router = useRouter();
  const [isWishlistLoading, setWishlistLoading] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(product.inWishlist);

  const { isAuthenticated, isLoading, token } = useAppSelector(
    (state) => state.auth
  );

  const handleWishlistToggle = async (e: any) => {
    e.preventDefault();
    console.log("Handling wishlist toggle for product:", product);
    setWishlistLoading(true);

    if (!isAuthenticated && isLoading) {
      setTimeout(() => {
        setWishlistLoading(false);
        Toast.show({
          type: "error",
          text1: "Authentication Required",
          text2: "Please login to add to wishlist",
        });
      }, 150);
      return;
    }

    try {
      const endpoint = isInWishlist
        ? `${API_CONFIG.BACKEND_URL}/wishlist/delete?code=${product.code}`
        : `${API_CONFIG.BACKEND_URL}/wishlist/add?code=${product.code}`;

      const method = isInWishlist ? "DELETE" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token!,
        },
        body: JSON.stringify({ code: product.code }),
      });

      if (response.ok) {
        setIsInWishlist(!isInWishlist);
        Toast.show({
          type: "success",
          text1: "Success",
          text2: isInWishlist ? "Removed from wishlist" : "Added to wishlist",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to update wishlist",
        });
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to update wishlist",
      });
    } finally {
      setWishlistLoading(false);
    }
  };

  const discountPercentage =
    ((product.mrp - product.sellingPrice) / product.mrp) * 100;

  return (
    <TouchableOpacity
      className="w-[170px] mr-3"
      onPress={() => router.push(`/product/${product.code}`)}
      activeOpacity={0.8}
    >
      <View className="bg-[#242424] rounded-lg p-3">
        <View className="relative mb-3">
          <Image
            source={{
              uri:
                product.visuals[0]?.dataURL ||
                "/placeholder.svg?height=200&width=160",
            }}
            className="rounded-md w-full h-48"
            resizeMode="cover"
          />
          <View className="absolute top-2 left-2 bg-black px-2 py-1 rounded">
            <Text className="text-white text-xs font-medium">New Arrival</Text>
          </View>
        </View>

        <View className="space-y-1 flex">
          <View className="flex-row justify-between  mt-2">
            <Text
              className="text-xs text-gray-400 font-semibold"
              numberOfLines={1}
            >
              {typeof product.brand === "string"
                ? product.brand
                : product.brand?.displayName}
            </Text>
            <TouchableOpacity
              onPress={handleWishlistToggle}
              disabled={isWishlistLoading}
              className=" p-2 -mt-2 rounded-full"
              activeOpacity={0.7}
            >
              {isWishlistLoading ? (
                <Loader2 size={16} color="#ffffff" />
              ) : (
                <Heart
                  size={16}
                  color={isInWishlist ? "#ef4444" : "#ffffff"}
                  fill={isInWishlist ? "#ef4444" : "transparent"}
                />
              )}
            </TouchableOpacity>
          </View>

          <Text
            className="text-sm text-white font-medium leading-tight"
            numberOfLines={2}
          >
            {product.name}
          </Text>

          <View className="flex-row items-center  mt-2">
            {discountPercentage > 0 ? (
              <>
                <Text className="text-white mr-1 font-bold text-sm">
                  ₹{product.sellingPrice}
                </Text>
                <Text className="text-gray-400 mr-3 line-through text-xs">
                  ₹{product.mrp}
                </Text>
                <Text className="text-green-500 text-xs font-semibold">
                  {discountPercentage.toFixed(0)}% off
                </Text>
              </>
            ) : (
              <Text className="text-white font-bold text-sm">
                ₹{product.sellingPrice}
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
