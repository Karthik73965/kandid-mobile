"use client"

import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image } from "react-native"
import { useRouter } from "expo-router"
import { useSelector } from "react-redux"
import type { RootState } from "../../../store/store"
import Toast from "react-native-toast-message"
import RatingModal from "../../../components/orders/RatingModal"
import type { CustomerOrder } from "../../../types/models"
import { API_CONFIG } from "../../../constants/config"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import { SafeAreaView } from "react-native-safe-area-context"

export default function OrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [loading, setloading] = useState(true)
  const [showRatingModal, setShowRatingModal] = useState<string | null>(null)

  const router = useRouter()
  const { isAuthenticated, isLoading, token } = useSelector((state: RootState) => state.auth)

  // Redirect if not authenticated
  useEffect(() => {
    if (isLoading && !isAuthenticated) {
      router.replace("/auth/login")
    } else if (!isLoading && isAuthenticated && token) {
      fetchOrders()
    }
  }, [isLoading, isAuthenticated, token, router])

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="small" color="#FBBF24" />
        <Text className="text-white mt-2">Initializing...</Text>
      </View>
    )
  }

  if (!isAuthenticated) return null

  const fetchOrders = async () => {
    setloading(true)
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/orders`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setOrders(Array.isArray(data) ? data : [])
      } else if (response.status === 404) {
        setOrders([])
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to load orders",
        })
      }
    } catch (error) {
      console.error("Error fetching orders:", error)
      Toast.show({
        type: "error",
        text1: "Failed to load orders",
      })
    } finally {
      setloading(false)
    }
  }

  const handleBack = () => {
    router.back()
  }

  const handleOrderClick = (order: CustomerOrder) => {
    const now = new Date()
    const createdDate = new Date(order.created)
    const diffMs = now.getTime() - createdDate.getTime()
    const diffDays = diffMs / (1000 * 60 * 60 * 24)

    if (diffDays <= 1) {
      router.push(`/profile/orders/tracking/${order.id}`)
    } else {
      router.push(`/profile/orders/details/${order.id}`)
    }
  }

  const handleRateOrder = (orderId: string) => {
    setShowRatingModal(orderId)
  }

  const handleRatingSubmit = (orderId: string, rating: number, feedback: string) => {
    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, isRated: true } : order)))
    setShowRatingModal(null)
    Toast.show({
      type: "success",
      text1: "Thank you for your rating!",
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "PACKED":
      case "SHIPPED":
        return <Ionicons name="car" size={20} color="#FBBF24" />
      case "DELIVERED":
        return <Ionicons name="checkmark-circle" size={20} color="#10B981" />
      case "CANCELLED":
        return <Ionicons name="close-circle" size={20} color="#EF4444" />
      default:
        return <Ionicons name="car" size={20} color="#FBBF24" />
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        {/* Header */}
        <View className="px-4 py-3 border-b border-gray-800">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <TouchableOpacity onPress={handleBack} className="p-1 -ml-1 mr-3">
                <Ionicons name="arrow-back" size={24} color="white" />
              </TouchableOpacity>
              <Text className="text-lg font-semibold text-white">My Orders</Text>
            </View>
            <TouchableOpacity className="flex-row items-center bg-white px-3 py-1 rounded-md">
              <MaterialIcons name="headset-mic" size={16} color="black" />
              <Text className="text-black text-sm font-bold ml-2">Help</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FBBF24" />
          <Text className="text-gray-400 mt-2">Loading your orders...</Text>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-black">
      {/* Header */}
      <View className="px-4 py-3 border-b border-gray-800">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={handleBack} className="p-1 -ml-1 mr-3">
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-white">My Orders</Text>
          </View>
          <TouchableOpacity className="flex-row items-center bg-white px-3 py-1 rounded-md">
            <MaterialIcons name="headset-mic" size={16} color="black" />
            <Text className="text-black text-sm font-bold ml-2">Help</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        {orders.length === 0 ? (
          <View className="items-center py-20">
            <View className="w-20 h-20 bg-gray-800 rounded-full items-center justify-center mb-4">
              <Ionicons name="car" size={40} color="#6B7280" />
            </View>
            <Text className="text-xl font-semibold text-white mb-2">No orders yet</Text>
            <Text className="text-gray-400 mb-6 text-center">
              Your orders will appear here once you make a purchase
            </Text>
            <TouchableOpacity onPress={() => router.push("/home")} className="bg-yellow-400 px-6 py-3 rounded-lg">
              <Text className="text-black font-semibold">Start Shopping</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="space-y-4">
            {orders.map((order) => (
              <TouchableOpacity
                key={order.id}
                onPress={() => handleOrderClick(order)}
                className="bg-[#1E1E1E] rounded-lg border border-gray-700 p-4"
              >
                {/* Order Status */}
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center space-x-2">
                    {getStatusIcon(order.status)}
                    <Text className="font-semibold text-white">Order Status: {order.status}</Text>
                  </View>
                  {order.items[0] && (
                    <Image
                      source={{ uri: order.items[0].visuals[0]?.dataURL }}
                      className="w-10 h-10 rounded-lg"
                    />
                  )}
                </View>

                {/* Order Details */}
                <Text className="text-gray-300 text-sm mb-3">
                  {order.items.length} Item{order.items.length > 1 ? "s" : ""} • ₹{order.billAmount} •{" "}
                  {formatDate(order.created)}
                </Text>

                {/* Payment Failed Reason */}
                {order.paymentStatus === "FAILED" && (
                  <View className="bg-[#4F4F4F] rounded px-3 py-2 mb-3">
                    <Text className="text-gray-300 text-sm">Reason: Payment processing failed</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Rating Modal */}
      <RatingModal
        orderId={showRatingModal || ""}
        onSubmit={handleRatingSubmit}
        onClose={() => setShowRatingModal(null)}
        visible={!!showRatingModal}
      />
    </SafeAreaView>
  )
}
