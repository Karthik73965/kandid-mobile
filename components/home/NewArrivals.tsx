"use client"

import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from "react-native"
import { ChevronRight } from "lucide-react-native"
import { useAppSelector } from "../../hooks/hooks"
import { useRouter } from "expo-router"
import Toast from "react-native-toast-message"
import { API_CONFIG } from "../../constants/config"
import  {SmallProductCard}  from "./SmallProductCard"

interface ProductVisual {
  id: number
  type: string
  dataURL: string
}

export interface SearchableProduct {
  code: string
  gender: string
  inWishlist: boolean
  name: string
  visuals: ProductVisual[]
  description: string
  available: boolean | null
  brand: string
  sellingPrice: number
  mrp: number
  category: string
  subCategory: string
  material: string
  color: string
  colorName: string
  occasion: string
  sleeve: string | null
  fit: string | null
  fitType: string | null
  pattern: string | null
  neckline: string | null
  closure: string | null
  closureType: string | null
  riseStyle: string | null
  style: string
  aesthetic: string | null
  trend: string | null
  active: boolean
}

interface ProductsResponse {
  products: SearchableProduct[]
  total: number
}

interface NewArrivalsProps {
  gender?: string
}

export default function NewArrivals({ gender }: NewArrivalsProps) {
  const router = useRouter()
  const [products, setProducts] = useState<SearchableProduct[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { isAuthenticated, token } = useAppSelector((state) => state.auth)

  useEffect(() => {
    fetchProducts()
  }, [isAuthenticated, gender])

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
          ...(gender && { gender: [gender] }),
        }),
      })

      if (response.ok) {
        const data: ProductsResponse = await response.json()
        let filteredProducts = data.products || []
        if (gender) {
          filteredProducts = filteredProducts.filter((product) => product.gender === gender)
        }
        setProducts(filteredProducts.slice(0, 5))
      } else {
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Failed to load new arrivals",
        })
      }
    } catch (error) {
      console.error("Error fetching new arrivals:", error)
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to load new arrivals",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <View className="px-4 py-4">
      <TouchableOpacity
        onPress={() => {
          router.push("/search")
        }}
      >
        <View className="flex-row items-center mb-3">
          <Text className="text-white text-xl font-bold">New Arrivals</Text>
          <ChevronRight size={20} color="#ffffff" className="ml-2" />
        </View>
      </TouchableOpacity>

      {/* Loading State */}
      {isLoading ? (
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color="#ffffff" className="mr-2" />
          <Text className="text-gray-400">Loading new arrivals...</Text>
        </View>
      ) : (
        /* Product Cards */
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2">
            {products.length === 0 ? (
              <View className="py-8 w-full">
                <Text className="text-gray-400 text-center">No new arrivals found</Text>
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
