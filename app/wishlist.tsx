"use client"

import { useState, useEffect, useCallback } from "react"
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native"
import { useRouter } from "expo-router"
import { useSelector } from "react-redux"
import { ArrowLeft, Heart, ShoppingBag } from "lucide-react-native"
import Toast from "react-native-toast-message"
import type { RootState } from "../store/store"
import { SmallProductCard } from "../components/home/SmallProductCard"
import { API_CONFIG } from "../constants/config"

interface Product {
  code: string
  gender: string
  inWishlist: boolean
  name: string
  description: string
  active: boolean
  available: null | boolean
  brand: {
    id: number
    displayName: string
    description: string
    fullName: string
    logoUrl: string
    officeAddress: string
    storeAddress: string
    gstId: null | string
    website: null | string
  }
  visuals: Array<{
    id: number
    type: string
    dataURL: string
  }>
  sellingPrice: number
  discounts: any[]
  mrp: number
  category: string
  subCategory: string
  inventory: Array<{
    sku: string
    size: string
    productCode: string
    availableStock: number
  }>
  material: string
  color: string
  colorCode: string
  colors: null | any
  occasion: string
  sleeve: string
  fit: string
  fitType: string
  pattern: string
  neckline: string
  closure: string
  closureType: string
  riseStyle: string
  style: string
  aesthetic: string
  trend: string
}

interface WishlistResponse {
  customerPhone: number
  products: Product[]
}

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<Product[]>([])
  const [Loading, setLoading] = useState(true)
  const [removingItems, setRemovingItems] = useState<Set<string>>(new Set())

  const router = useRouter()
  const { isAuthenticated, isLoading, token } = useSelector((state: RootState) => state.auth)

  const fetchWishlist = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/wishlist`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data: WishlistResponse = await response.json()
        setWishlistItems(data.products || [])
      } else if (response.status === 500) {
        // Wishlist not found - empty wishlist
        setWishlistItems([])
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to load wishlist",
        })
      }
    } catch (error) {
      console.error("Error fetching wishlist:", error)
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load wishlist",
      })
    } finally {
      setLoading(false)
    }
  }, [token])

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/auth/login")
    } else if (!isLoading && isAuthenticated && token) {
      fetchWishlist()
    }
  }, [isLoading, isAuthenticated, token, router, fetchWishlist])

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#FBBF24" />
        <Text className="text-white mt-2">Initializing...</Text>
      </View>
    )
  }

  if (!isAuthenticated) return null

  const handleRemoveFromWishlist = async (productCode: string) => {
    setRemovingItems((prev) => new Set(prev).add(productCode))

    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/wishlist/delete?code=${productCode}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: productCode }),
      })

      if (response.ok) {
        // Immediately remove from UI
        setWishlistItems((prev) => prev.filter((item) => item.code !== productCode))
        Toast.show({
          type: "success",
          text1: "Success",
          text2: "Removed from wishlist",
        })
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to remove from wishlist",
        })
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error)
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to remove from wishlist",
      })
    } finally {
      setRemovingItems((prev) => {
        const newSet = new Set(prev)
        newSet.delete(productCode)
        return newSet
      })
    }
  }

  const handleBack = () => {
    router.back()
  }

  if (Loading) {
    return (
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center px-4 py-3 border-b border-gray-800 mt-12">
          <TouchableOpacity onPress={handleBack} className="p-1 -ml-1 mr-3">
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-white">My Wishlist</Text>
        </View>

        {/* Loading */}
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FBBF24" />
          <Text className="text-gray-400 mt-2">Loading your wishlist...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className="flex-1 mt-12">
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-gray-800">
        <TouchableOpacity onPress={handleBack} className="p-1 -ml-1 mr-3">
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        <Text className="text-lg font-semibold text-white">My Wishlist</Text>
      </View>

      {/* Content */}
      <ScrollView horizontal={false} showsVerticalScrollIndicator={false} className="flex-1 px-4 py-6">
        {wishlistItems.length === 0 ? (
          /* Empty State */
          <View className="flex-1 items-center justify-center py-20">
            <View className="w-20 h-20 bg-gray-800 rounded-full items-center justify-center mb-4">
              <Heart size={40} color="#6B7280" />
            </View>
            <Text className="text-xl font-semibold text-white mb-2 text-center">Your wishlist is empty</Text>
            <Text className="text-gray-400 mb-6 text-center max-w-sm">
              Save items you love by tapping the heart icon when browsing products
            </Text>
            <TouchableOpacity
              onPress={() => router.push("/home")}
              className="bg-yellow-400 px-6 py-3 rounded-lg flex-row items-center gap-2"
            >
              <ShoppingBag size={16} color="black" />
              <Text className="text-black font-semibold">Start Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Product Grid */
          <View className="flex-row flex-wrap justify-between">
            {wishlistItems.map((product, index) => (
              <View key={product.code} className="mb-4">
                <SmallProductCard {...product} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}