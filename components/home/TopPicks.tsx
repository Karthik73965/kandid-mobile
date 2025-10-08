"use client"

import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native"
import { ChevronRight } from "lucide-react-native"
import { useAppSelector } from "../../hooks/hooks"
import { useRouter } from "expo-router"
import Toast from "react-native-toast-message"
import { API_CONFIG } from "../../constants/config"
import { SmallProductCard } from "./SmallProductCard"

interface Product {
  code: string
  gender: string
  inWishlist: boolean
  name: string
  visuals: Array<{
    id: number
    type: string
    dataURL: string
  }>
  description: string
  brand: string
  sellingPrice: number
  mrp: number
  category: string
  subCategory: string
  material: string
  color: string
  colorName: string
  occasion: string
  fit: string
  style: string
  active: boolean
}

interface ProductResponse {
  products: Product[]
  total: number
}

const filters = [
  { label: "Under 999", priceFrom: 0, priceTo: 999 },
  { label: "Under 1299", priceFrom: 0, priceTo: 1299 },
  { label: "Under 1599", priceFrom: 0, priceTo: 1599 },
  { label: "Under 1999", priceFrom: 0, priceTo: 1999 },
]

interface TopPicksProps {
  gender?: string
}

export default function TopPicks({ gender }: TopPicksProps) {
  const router = useRouter()
  const [selected, setSelected] = useState(filters[0])
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [wishlistLoading, setWishlistLoading] = useState<string | null>(null)

  const { isAuthenticated, token } = useAppSelector((state) => state.auth)

  useEffect(() => {
    fetchProducts()
  }, [gender, selected])

  const fetchProducts = async () => {
    setIsLoading(true)
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      }

      if (isAuthenticated && token) {
        headers.Authorization = token
      }

      const response = await fetch(`${API_CONFIG.BACKEND_URL}/products?pg=0&pgsize=10`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          priceFrom: selected.priceFrom,
          priceTo: selected.priceTo,
          ...(gender && { gender: [gender] }),
        }),
      })

      if (response.ok) {
        const data: ProductResponse = await response.json()
        let filteredProducts = data.products || []
        if (gender) {
          filteredProducts = filteredProducts.filter((product) => product.gender === gender)
        }
        setProducts(filteredProducts.slice(0, 5))
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to load products",
        })
      }
    } catch (error) {
      console.error("Error fetching products:", error)
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load products",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleWishlistToggle = async (product: Product) => {
    if (!isAuthenticated) {
      Toast.show({
        type: "error",
        text1: "Authentication Required",
        text2: "Please log in to add items to wishlist",
      })
      return
    }

    setWishlistLoading(product.code)
    try {
      const endpoint = product.inWishlist
        ? `${API_CONFIG.BACKEND_URL}/wishlist/delete?code=${product.code}`
        : `${API_CONFIG.BACKEND_URL}/wishlist/add?code=${product.code}`

      const method = product.inWishlist ? "DELETE" : "POST"

      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token!,
        },
        body: JSON.stringify({ code: product.code }),
      })

      if (response.ok) {
        setProducts((prev) => prev.map((p) => (p.code === product.code ? { ...p, inWishlist: !p.inWishlist } : p)))

        Toast.show({
          type: "success",
          text1: "Success",
          text2: product.inWishlist ? "Removed from wishlist" : "Added to wishlist",
        })
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to update wishlist",
        })
      }
    } catch (error) {
      console.error("Error updating wishlist:", error)
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to update wishlist",
      })
    } finally {
      setWishlistLoading(null)
    }
  }

  const calculateDiscount = (mrp: number, sellingPrice: number) => {
    const discount = Math.round(((mrp - sellingPrice) / mrp) * 100)
    return discount > 0 ? `${discount}% OFF` : null
  }

  return (
    <View className="px-4 py-4">
      <TouchableOpacity
        onPress={() => router.push(`/search?priceTo=${selected.priceTo}&gender=${gender}`)}
        activeOpacity={0.8}
      >
        <View className="flex-row items-center gap-2 mb-3">
          <Text className="text-white text-xl md:text-2xl font-roboto">Top Picks {selected.label.toLowerCase()}</Text>
          <ChevronRight size={20} color="#ffffff" />
        </View>
      </TouchableOpacity>

      {/* Filter Pills */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
        <View className="flex-row gap-2">
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.label}
              onPress={() => setSelected(filter)}
              disabled={isLoading}
              className={`px-4 py-1 font-roboto rounded-full border transition-colors ${
                selected.label === filter.label ? "bg-[#2E2E2E] border-[#2E2E2E]" : "border-gray-600"
              } ${isLoading ? "opacity-50" : ""}`}
              activeOpacity={0.8}
            >
              <Text
                className={`text-sm md:text-sm ${
                  selected.label === filter.label ? "text-white font-medium" : "text-gray-300"
                }`}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Loading State */}
      {isLoading ? (
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color="#ffffff" className="mr-2" />
          <Text className="text-gray-400">Loading products...</Text>
        </View>
      ) : (
        /* Product Cards */
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="font-inter">
          <View className="flex-row gap-2">
            {products.length === 0 ? (
              <View className="py-8 w-full">
                <Text className="text-gray-400 text-center">No products found in this price range</Text>
              </View>
            ) : (
              products.map((product, index) => (
                <View key={index} className="min-w-[160px]">
                  <SmallProductCard {...product} />
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </View>
  )
}
