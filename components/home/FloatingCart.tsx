"use client"

import { useEffect, useState } from "react"
import { View, Text, TouchableOpacity, Image } from "react-native"
import { ChevronRight } from "lucide-react-native"
import { useRouter } from "expo-router"
import { useAppSelector } from "../../hooks/hooks"
import { API_CONFIG } from "../../constants/config"

interface CartProduct {
  visuals: Array<{ dataURL: string }>
  [key: string]: any
}

export default function FloatingCart() {
  const [cartItems, setCartItems] = useState<CartProduct[]>([])
  const { isAuthenticated, isLoading, token } = useAppSelector((state) => state.auth)
  const router = useRouter()

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && token) {
        fetchCartItems()
      } else {
        setCartItems([])
      }
    }
  }, [isAuthenticated, isLoading, token])

  const fetchCartItems = async () => {
    if (!isAuthenticated || !token) return

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)

      const response = await fetch(`${API_CONFIG.BACKEND_URL}/cart`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        const cartArray = Array.isArray(data) ? data : data.items || data.cart_items || []
        setCartItems(cartArray)
      } else if (response.status === 404) {
        setCartItems([])
      } else {
        console.error("Failed to fetch cart items:", response.status)
        setCartItems([])
      }
    } catch (error: any) {
      if (error.name !== "AbortError") {
        console.error("Failed to fetch cart items:", error)
      }
      setCartItems([])
    }
  }

  if (cartItems.length === 0) return null

  return (
    <View
      className="absolute bottom-20 z-50"
      style={{
        left: "50%",
        transform: [{ translateX: -100 }], // Approximate center positioning
      }}
    >
      <TouchableOpacity
        onPress={() => router.push("/cart")}
        className="flex-row bg-[#fff500] p-2 items-center justify-center rounded-full shadow-2xl"
      >
        <View
          className="flex-row relative h-10"
          style={{
            width: cartItems.length * 20 + 20,
            maxWidth: 80,
          }}
        >
          {cartItems.map((item, index) => {
            if (index > 2) return null // Limit to 3 items
            return (
              <Image
                source={{ uri: item.visuals[0]?.dataURL }}
                key={index}
                style={{
                  left: index * 20,
                  zIndex: index,
                }}
                className="h-10 w-10 object-cover rounded-full absolute top-0 border-[3px] border-white shadow-md"
              />
            )
          })}
        </View>

        <View className="flex flex-col justify-center">
          <Text className="text-base font-medium text-gray-800 ml-2">View Cart</Text>
          <Text className="text-xs text-gray-700 font-medium ml-2">
            {cartItems.length} item{cartItems.length > 1 ? "s" : ""}
          </Text>
        </View>

        <View className="flex items-center justify-center h-10 w-10 bg-[#F9DF03] rounded-full shadow-md ml-2">
          <ChevronRight color="#374151" size={20} />
        </View>
      </TouchableOpacity>
    </View>
  )
}
