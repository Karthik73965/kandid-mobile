"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
} from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useSelector } from "react-redux"
import type { RootState } from "../../store/store"
import { ArrowLeft, Heart, Share2, Shield, ShoppingCart, Box, ChevronRight, Loader2 } from "lucide-react-native"
import Toast from "react-native-toast-message"
import AsyncStorage from "@react-native-async-storage/async-storage"
import SwipeSlider from "../../components/product/SwiperSlider"
import { API_CONFIG } from "../../constants/config"

// Color mapping for common colors
const colorMap: Record<string, string> = {
  Peach: "#FFCBA4",
  Green: "#4A5D23",
  Blue: "#1E40AF",
  Purple: "#7C3AED",
  Black: "#000000",
  Red: "#DC2626",
  White: "#FFFFFF",
  Yellow: "#FCD34D",
  Pink: "#EC4899",
  Orange: "#F97316",
  Brown: "#92400E",
  Grey: "#6B7280",
}

interface Product {
  code: string
  name: string
  brand: {
    displayName: string
    fullName: string
    logoUrl: string
    officeAddress: string
    storeAddress: string
  }
  mrp: number
  sellingPrice: number
  color: string
  colors?: Array<{
    productCode: string
    colorCode?: string
    color: string
  }>
  category: string
  material: string
  fit: string
  description: string
  visuals: Array<{
    dataURL: string
  }>
  inventory: Array<{
    size: string
    sku: string
    availableStock: number
  }>
  inWishlist: boolean
}

export default function ProductDetailScreen() {
  const { code } = useLocalSearchParams()
  const router = useRouter()
  const productCode = code as string

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedSize, setSelectedSize] = useState<string | null>("")
  const [selectedColor, setSelectedColor] = useState("")
  const [wishlist, setWishlist] = useState(false)
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  const { isAuthenticated, isLoading, token } = useSelector((state: RootState) => state.auth)

  useEffect(() => {

    const fetchProduct = async () => {
      try {
        setLoading(true)
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        }

        if (isAuthenticated && token) {
          headers["Authorization"] = `Bearer ${token}`
        }

        const response = await fetch(`${API_CONFIG.BACKEND_URL}/products/${productCode}`, { headers })

        if (!response.ok) {
          throw new Error("Product not found")
        }

        const productData: Product = await response.json()
        setProduct(productData)

        if (productData.inWishlist) {
          setWishlist(true)
        }

        if (productData.inventory?.length > 0) {
          const availableItem = productData.inventory.find((item) => item.availableStock > 0)
          setSelectedSize(availableItem ? availableItem.size : null)
        }

        if (productData.color) {
          setSelectedColor(productData.color)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch product")
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [productCode]) // Removed isAuthenticated and token from dependencies to prevent infinite re-renders

  const addToCart = async (isBuyNow: boolean) => {
    try {
      if (!isAuthenticated || !token) {
        Toast.show({
          type: "error",
          text1: isBuyNow ? "Please login to buy now" : "Please login to add to cart",
        })
        return
      }

      const selectedInventory = product?.inventory.find((x) => x.size === selectedSize)

      if (!selectedInventory) {
        Toast.show({
          type: "error",
          text1: "Please select a size",
        })
        return
      }

      const requestBody = {
        sku: selectedInventory.sku,
        quantity: 1,
      }

      const response = await fetch(`${API_CONFIG.BACKEND_URL}/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        const data = await response.json()
        await AsyncStorage.setItem("cart_item_count", data.length.toString())

        if (isBuyNow) {
          Toast.show({
            type: "success",
            text1: "Added to cart! Redirecting...",
          })
          setTimeout(() => {
            router.push("/cart")
          }, 1000)
        } else {
          Toast.show({
            type: "success",
            text1: "Added to cart!",
          })
        }
      } else {
        Toast.show({
          type: "error",
          text1: isBuyNow ? "Failed to buy now" : "Failed to add to cart",
        })
      }
    } catch (error) {
      console.error("Error adding to cart:", error)
      Toast.show({
        type: "error",
        text1: "Failed to add to cart",
      })
    }
  }

  const handleAddToCart = () => addToCart(false)
  const handleBuyNow = () => addToCart(true)

  const handleShare = async () => {
    // For React Native, we can use the Share API or copy to clipboard
    Toast.show({
      type: "success",
      text1: "Share functionality will be implemented",
    })
  }

  const handleWishlistToggle = async () => {
    if (!isAuthenticated || !product) {
      Toast.show({
        type: "error",
        text1: "Please log in to add items to wishlist",
      })
      return
    }

    setWishlistLoading(true)
    try {
      const endpoint = wishlist
        ? `${API_CONFIG.BACKEND_URL}/wishlist/delete?code=${product.code}`
        : `${API_CONFIG.BACKEND_URL}/wishlist/add?code=${product.code}`

      const method = wishlist ? "DELETE" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: product.code }),
      })

      if (response.ok) {
        setWishlist((prev) => !prev)
        Toast.show({
          type: "success",
          text1: wishlist ? "Removed from wishlist" : "Added to wishlist",
        })
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to update wishlist",
        })
      }
    } catch (error) {
      console.error("Error updating wishlist:", error)
      Toast.show({
        type: "error",
        text1: "Failed to update wishlist",
      })
    } finally {
      setWishlistLoading(false)
    }
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-[#171717] justify-center items-center">
        <ActivityIndicator size="large" color="#FFF100" />
      </SafeAreaView>
    )
  }

  if (error || !product) {
    return (
      <SafeAreaView className="flex-1 bg-[#171717] justify-center items-center">
        <Text className="text-2xl font-bold text-white mb-2">Product Not Found</Text>
        <Text className="text-gray-400">{error || "The requested product could not be found."}</Text>
        <TouchableOpacity onPress={() => router.back()} className="mt-4 bg-yellow-400 px-6 py-3 rounded-lg">
          <Text className="text-black font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )
  }

  const discountPercentage = Math.round(((product.mrp - (product.sellingPrice || product.mrp)) / product.mrp) * 100)

  const getColorHex = (colorName: string) => {
    return colorMap[colorName] || "#CCCCCC"
  }

  const availableColors =
    product.colors && product.colors.length > 0
      ? product.colors.map((c) => ({
          id: c.productCode,
          name: c.colorCode || product.color,
          value: c.color,
        }))
      : [
          {
            id: productCode,
            name: product.color,
            value: getColorHex(product.color),
          },
        ]

  return (
    <SafeAreaView className="flex-1 bg-[#171717]">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 pt-2">
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft size={24} color="#ffffff" />
          </TouchableOpacity>
          <View className="flex-row space-x-3">
            <TouchableOpacity onPress={handleShare}>
              <Share2 size={24} color="#ffffff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleWishlistToggle} disabled={wishlistLoading}>
              {wishlistLoading ? (
                <Loader2 size={24} color="#ffffff" />
              ) : (
                <Heart size={24} color={wishlist ? "#ef4444" : "#ffffff"} fill={wishlist ? "#ef4444" : "transparent"} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Product Images */}
        <View className="w-full aspect-square px-2">
          {product.visuals && product.visuals.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(event.nativeEvent.contentOffset.x / event.nativeEvent.layoutMeasurement.width)
                setCurrentImageIndex(index)
              }}
            >
              {product.visuals.map((visual, index) => (
                <Image
                  key={index}
                  source={{ uri: visual.dataURL }}
                  className="w-full h-full rounded-2xl"
                  style={{ width: Dimensions.get("window").width - 16 }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <View className="w-full h-full flex items-center justify-center bg-gray-800 rounded-2xl">
              <Text className="text-gray-400">No image available</Text>
            </View>
          )}

          {/* Image Indicators */}
          {product.visuals && product.visuals.length > 1 && (
            <View className="absolute bottom-4 left-0 right-0 flex-row justify-center space-x-2">
              {product.visuals.map((_, index) => (
                <View
                  key={index}
                  className={`h-2 rounded-full ${index === currentImageIndex ? "w-6 bg-white" : "w-2 bg-white/50"}`}
                />
              ))}
            </View>
          )}
        </View>

        {/* Product Info */}
        <View className="px-4 py-2">
          {/* Brand */}
          <Text className="text-base text-gray-400 font-bold">{product.brand.displayName}</Text>

          {/* Product Name */}
          <Text className="text-lg font-semibold text-white mb-2">{product.name}</Text>

          {/* Price */}
          <View className="flex-row items-baseline mb-1">
            {discountPercentage > 0 ? (
              <>
                <Text className="text-xl font-bold text-white mr-2">₹{product.sellingPrice || product.mrp}</Text>
                <Text className="text-sm text-gray-500 line-through mr-2">MRP ₹{product.mrp}</Text>
                <View className="bg-yellow-400 px-3 py-1 rounded">
                  <Text className="text-black text-sm font-bold">{discountPercentage}% OFF</Text>
                </View>
              </>
            ) : (
              <Text className="text-xl font-bold text-white mr-2">₹{product.sellingPrice || product.mrp}</Text>
            )}
          </View>
          <Text className="text-sm text-gray-500 mb-4">(Inclusive of all Taxes)</Text>

          {/* Delivery Info */}
          <View className="bg-yellow-400 px-3 py-3 rounded-md mb-4 flex-row items-center justify-center">
            <Image source={{ uri: "/icons/delivery.png" }} className="w-8 h-8 mr-3" />
            <Text className="text-black font-semibold">Get it delivered within 60min</Text>
          </View>

          {/* Color Selection */}
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-semibold text-white">Color: {selectedColor}</Text>
            </View>
            <View className="flex-row items-center space-x-3">
              {availableColors.map((color, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setSelectedColor(color.name)
                    if (color.id !== productCode) {
                      router.push(`/product/${color.id}`)
                    }
                  }}
                  className={`w-8 h-8 rounded-full border-2 ${
                    productCode === color.id ? "border-yellow-400" : "border-gray-300"
                  }`}
                  style={{ backgroundColor: color?.value }}
                />
              ))}
            </View>
          </View>

          {/* Size Selection */}
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="font-semibold text-white">Size: {selectedSize}</Text>
              <TouchableOpacity>
                <Text className="text-white underline">Size Chart</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center space-x-3 flex-wrap">
              {product.inventory.map((item) => (
                <TouchableOpacity
                  key={item.size}
                  onPress={() => setSelectedSize(item.size)}
                  className={`px-4 py-2 border rounded-lg font-semibold mb-2 ${
                    selectedSize === item.size ? "bg-yellow-400/10 border-yellow-400" : "border-gray-300"
                  } ${item.availableStock === 0 ? "opacity-50" : ""}`}
                  disabled={item.availableStock === 0}
                >
                  <Text
                    className={`${
                      selectedSize === item.size ? "text-yellow-400" : "text-white"
                    } ${item.availableStock === 0 ? "line-through" : ""}`}
                  >
                    {item.size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row bg-[#1E1E1E] rounded-2xl py-2 gap-3 mb-4">
            <View className="flex-1 items-center justify-center py-3">
              <Box size={32} color="#ffffff" />
              <Text className="text-white text-xs mt-2">7 Day Return</Text>
            </View>
            <View className="flex-1 items-center justify-center py-3">
              <Shield size={32} color="#ffffff" />
              <Text className="text-white text-xs mt-2">Genuine Product</Text>
            </View>
            <View className="flex-1 items-center justify-center py-3">
              <ShoppingCart size={32} color="#ffffff" />
              <Text className="text-white text-xs mt-2">Try and Buy</Text>
            </View>
          </View>

          {/* Store Info */}
          <TouchableOpacity
            onPress={() => router.push(`/search?brand=${product.brand.displayName}`)}
            className="border border-gray-600 bg-[#1E1E1E] rounded-lg p-4 flex-row items-center justify-between mb-4"
          >
            <View className="flex-row items-center space-x-3">
              <View className="w-12 h-12 rounded-xl">
                <Image
                  source={{ uri: product.brand.logoUrl }}
                  className="w-full h-full rounded-xl"
                  resizeMode="cover"
                />
              </View>
              <View>
                <Text className="font-bold text-white">{product.brand.displayName}</Text>
                <Text className="text-sm text-gray-400">Explore more products</Text>
              </View>
            </View>
            <ChevronRight size={24} color="#ffffff" />
          </TouchableOpacity>

          {/* Product Details */}
          <View className="mb-4 bg-[#1E1E1E] rounded-2xl p-4">
            <Text className="text-lg font-semibold mb-3 text-white underline">Product Details</Text>
            <View className="space-y-2">
              <View className="flex-row items-start">
                <View className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3" />
                <Text className="text-white flex-1">{product.fit}</Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3" />
                <Text className="text-white flex-1">Package contains: 1 {product.category.toLowerCase()}</Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3" />
                <Text className="text-white flex-1">Machine wash</Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3" />
                <Text className="text-white flex-1">100% {product.material}</Text>
              </View>
              <View className="flex-row items-start">
                <View className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-3" />
                <Text className="text-white flex-1">Product Code: {product.code}</Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View className="bg-[#1E1E1E] rounded-2xl p-4 mb-4">
            <Text className="text-lg font-semibold underline mb-3 text-white">DESCRIPTION</Text>
            <View
              style={{
                maxHeight: isExpanded ? undefined : 100,
                overflow: "hidden",
              }}
            >
              <Text className="text-white mb-2">{product.description}</Text>
              <Text className="text-white">• Marketed By: {product.brand.fullName}</Text>
              <Text className="text-white">• {product.brand.officeAddress}</Text>
              <Text className="text-white">• {product.brand.storeAddress}</Text>
              <Text className="text-white">• For any help Mail us at help@kandid.me</Text>
            </View>
            <TouchableOpacity onPress={() => setIsExpanded(!isExpanded)} className="mt-2 flex-row items-center">
              <Text className="text-yellow-400 mr-2">{isExpanded ? "Show Less" : "See More"}</Text>
              <ChevronRight
                size={16}
                color="#FFF100"
                style={{
                  transform: [{ rotate: isExpanded ? "90deg" : "0deg" }],
                }}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom padding for swipe slider */}
        <View className="h-24" />
      </ScrollView>

      {/* Swipe Slider */}
      <SwipeSlider onAddToCart={handleAddToCart} onBuyNow={handleBuyNow} />
    </SafeAreaView>
  )
}
