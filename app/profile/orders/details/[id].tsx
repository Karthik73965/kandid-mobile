"use client"

import { useState, useEffect } from "react"
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Modal, Image } from "react-native"
import { useRouter, useLocalSearchParams } from "expo-router"
import { useSelector } from "react-redux"
import type { RootState } from "../../../../store/store"
import Toast from "react-native-toast-message"
import { API_CONFIG } from "../../../../constants/config"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import * as WebBrowser from "expo-web-browser"
import { SafeAreaView } from "react-native-safe-area-context"

interface OrderItem {
  id: string
  name: string
  brand:string 
  visuals: { dataURL: string }[]
  sellingPrice: number
  quantity: number
  size: string
  color: string
  returned: boolean
}

interface Order {
  id: string
  status: string
  paymentStatus: string
  billAmount: number
  created: string
  items: OrderItem[]
  
    name: string
    phone: string
    line1: string
    city: string
    state: string
    postalCode: string
  
  deliveryPartner?: {
    name: string
    phone: string
  }
  paymentMethod: string
}

const returnReasons = ["Defective product", "Damaged", "Change of mind", "Out of stock", "Incorrect item received"]

export default function OrderDetailsPage() {
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setloading] = useState(true)
  const [showReturnModal, setShowReturnModal] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [showFailureModal, setShowFailureModal] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedReasons, setSelectedReasons] = useState<string[]>([])
  const [selectedItemId, setSelectedItemId] = useState<string>("")

  const router = useRouter()
  const { id } = useLocalSearchParams()
  const { isAuthenticated, isLoading, token } = useSelector((state: RootState) => state.auth)

  useEffect(() => {
    if (isLoading && !isAuthenticated) {
      router.replace("/auth/login")
    } else if (!isLoading && isAuthenticated && token && id) {
      fetchOrder()
    }
  }, [isLoading, isAuthenticated, token, id])

  const fetchOrder = async () => {
    setloading(true)
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/orders/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setOrder(data)
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to load order details",
        })
      }
    } catch (error) {
      console.error("Error fetching order:", error)
      Toast.show({
        type: "error",
        text1: "Failed to load order details",
      })
    } finally {
      setloading(false)
    }
  }

  const handleReturn = (itemId: string) => {
    setSelectedItemId(itemId)
    setShowReturnModal(true)
  }

  const handleReasonToggle = (reason: string) => {
    if (selectedReasons.includes(reason)) {
      setSelectedReasons(selectedReasons.filter((r) => r !== reason))
    } else {
      setSelectedReasons([...selectedReasons, reason])
    }
  }

  const handleReturnSubmit = async () => {
    setIsProcessing(true)
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/orders/${id}/items/${selectedItemId}/return`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reasons: selectedReasons }),
      })

      if (response.ok) {
        setShowReturnModal(false)
        setSelectedReasons([])
        setSelectedItemId("")
        setShowSuccessModal(true)
        Toast.show({
          type: "success",
          text1: "Return request submitted successfully",
        })
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to submit return request",
        })
      }
    } catch (error) {
      console.error("Error returning order:", error)
      Toast.show({
        type: "error",
        text1: "Failed to submit return request",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRetryPayment = async () => {
    setIsProcessing(true)
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/orders/${id}/retry-payment`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const { paymentUrl } = await response.json()

        const result = await WebBrowser.openBrowserAsync(paymentUrl, {
          dismissButtonStyle: "close",
          readerMode: false,
          controlsColor: "#000000",
        })

        if (result.type === "dismiss") {
          // Check payment status after browser closes
          fetchOrder()
        }
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to retry payment",
        })
      }
    } catch (error) {
      console.error("Error retrying payment:", error)
      Toast.show({
        type: "error",
        text1: "Failed to retry payment",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  }

  if (isLoading || loading) {
    return (
      <View className="flex-1 bg-black">
        {/* Header */}
        <View className="border-b border-gray-800 px-4 py-3">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1 mr-3">
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-white">Order Details</Text>
          </View>
        </View>

        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FBBF24" />
          <Text className="text-gray-400 mt-2">Loading order details...</Text>
        </View>
      </View>
    )
  }

  if (!isAuthenticated || !order) return null

  return (
    <SafeAreaView className="flex-1 bg-black">
      {/* Header */}
      <View className="border-b border-gray-800 px-4 py-3">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="p-1 -ml-1 mr-3">
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-white">Order Details</Text>
        </View>
      </View>

      <ScrollView className="flex-1 py-6">
        {/* Order Status Card */}
        <View className="mx-4 rounded-lg border border-gray-600">
          <View className="flex-row items-center rounded-t-lg p-2 bg-[#2c2c2c]">
            <View
              className={`w-3 h-3 rounded-full mr-2 ${order.status === "DELIVERED" ? "bg-green-400" : "bg-yellow-400"}`}
            />
            <Text className={`font-semibold ${order.status === "DELIVERED" ? "text-green-400" : "text-yellow-400"}`}>
              {order.status === "DELIVERED" ? "Order Delivered" : `Order ${order.status}`}
            </Text>
          </View>

          {/* Delivery Details */}
          <View className="rounded-b-lg bg-[#1E1E1E] p-2">
            <View className="mb-3">
              <View className="flex-row items-center mb-1">
                <View className="w-2 h-2 bg-white rounded-full mr-2" />
                <Text className="text-white font-medium">Delivery Address</Text>
              </View>
              <Text className="text-gray-300 ml-4">
                {order?.line1}, {order?.city}, {order?.state} - {order?.postalCode}
              </Text>
            </View>

            {/* Delivery Partner */}
            {order.deliveryPartner && (
              <View className="mb-3">
                <View className="flex-row items-center mb-1">
                  <View className="w-2 h-2 bg-white rounded-full mr-2" />
                  <Text className="text-white font-medium">Delivery Partner</Text>
                </View>
                <Text className="text-gray-300 ml-4">
                  {order.deliveryPartner.name} - {order.deliveryPartner.phone}
                </Text>
              </View>
            )}

            {/* Pay Now Button for Pending Payments */}
            {order.paymentStatus === "PENDING" && order.paymentMethod === "PREPAID" && (
              <TouchableOpacity
                onPress={handleRetryPayment}
                disabled={isProcessing}
                className="bg-yellow-400 mx-2 my-2 px-4 py-2 rounded-lg"
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="black" />
                ) : (
                  <Text className="text-black font-semibold text-center">Pay Now - ₹{order.billAmount}</Text>
                )}
              </TouchableOpacity>
            )}

            {/* Download Invoice */}
            {order.status === "DELIVERED" && (
              <TouchableOpacity className="bg-yellow-400 mx-2 my-2 px-4 py-2 rounded-lg flex-row items-center justify-center">
                <MaterialIcons name="download" size={16} color="black" />
                <Text className="text-black font-semibold ml-2">Download Invoice</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Product Items */}
        <View className="px-4 mt-5">
          {order.items.map((item) => (
            <View key={item.id} className="flex-row items-center mb-4">
              <Image
                source={{ uri: item.visuals[0]?.dataURL }}
                className="w-16 h-16 rounded-lg"
              />
              <View className="ml-3 flex-1">
                <Text className="font-medium text-white">{item.brand}</Text>
                <Text className="text-sm text-gray-300">{item.name}</Text>
                <Text className="text-sm text-gray-400">
                  ₹{item.sellingPrice} • Color: {item.color}
                </Text>
              </View>

              {/* Return Button */}
              {order.status === "DELIVERED" && (
                <TouchableOpacity
                  onPress={() => handleReturn(item.id)}
                  disabled={item.returned}
                  className={`px-4 py-2 rounded-lg ${item.returned ? "bg-[#252525] opacity-50" : "bg-[#252525]"}`}
                >
                  <Text className="text-white font-semibold">{item.returned ? "Return Processed" : "Return"}</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Order Summary */}
        <View className="mx-4 mt-6 bg-[#1E1E1E] rounded-lg p-4">
          <Text className="font-semibold mb-4 text-white">Order Summary</Text>
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-gray-400">Order ID</Text>
              <Text className="text-white">{order.id}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-400">Payment Method</Text>
              <Text className="text-white">
                {order.paymentMethod === "CASH_ON_DELIVERY" ? "Cash on Delivery" : "Online Payment"}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-400">Payment Status</Text>
              <Text
                className={`${
                  order.paymentStatus === "SUCCESS"
                    ? "text-green-400"
                    : order.paymentStatus === "FAILED"
                      ? "text-red-400"
                      : "text-yellow-400"
                }`}
              >
                {order.paymentStatus}
              </Text>
            </View>
            <View className="border-t border-gray-700 pt-2 mt-2">
              <View className="flex-row justify-between">
                <Text className="text-white font-semibold text-lg">Total Amount</Text>
                <Text className="text-white font-semibold text-lg">₹{order.billAmount}</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Return Modal - Bottom Sheet Style */}
      <Modal visible={showReturnModal} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-[#1e1e1e] rounded-t-2xl p-6">
            <Text className="text-lg font-semibold text-white mb-4">Reason for Return</Text>
            <Text className="text-gray-400 text-sm mb-6">Pick a reason for returning the product</Text>

            <View className="mb-6">
              {returnReasons.map((reason) => (
                <TouchableOpacity
                  key={reason}
                  onPress={() => handleReasonToggle(reason)}
                  className={`w-full px-4 py-3 rounded-lg border mb-3 ${
                    selectedReasons.includes(reason) ? "border-yellow-400 bg-yellow-400/10" : "border-gray-600"
                  }`}
                >
                  <Text className={`${selectedReasons.includes(reason) ? "text-yellow-400" : "text-gray-300"}`}>
                    {reason}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={() => {
                  setShowReturnModal(false)
                  setSelectedReasons([])
                  setSelectedItemId("")
                }}
                className="flex-1 bg-gray-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center">Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleReturnSubmit}
                disabled={selectedReasons.length === 0}
                className="flex-1 bg-yellow-400 py-3 rounded-lg disabled:opacity-50"
              >
                <Text className="text-black font-semibold text-center">Submit Return</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal visible={showSuccessModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-[#1e1e1e] rounded-lg p-6 w-full max-w-sm items-center">
            <View className="w-16 h-16 bg-green-500 rounded-full items-center justify-center mb-4">
              <Ionicons name="checkmark-circle" size={32} color="white" />
            </View>
            <Text className="text-lg font-semibold text-white mb-2">Order Successful!</Text>
            <Text className="text-gray-400 mb-6 text-center">Your payment was processed successfully.</Text>
            <TouchableOpacity
              onPress={() => setShowSuccessModal(false)}
              className="w-full bg-yellow-400 py-3 rounded-lg"
            >
              <Text className="text-black font-semibold text-center">Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Failure Modal */}
      <Modal visible={showFailureModal} transparent animationType="fade">
        <View className="flex-1 bg-black/50 justify-center items-center px-4">
          <View className="bg-[#1e1e1e] rounded-lg p-6 w-full max-w-sm items-center">
            <View className="w-16 h-16 bg-red-500 rounded-full items-center justify-center mb-4">
              <Ionicons name="close" size={32} color="white" />
            </View>
            <Text className="text-lg font-semibold text-white mb-2">Payment Failed!</Text>
            <Text className="text-gray-400 mb-6 text-center">
              Your payment could not be processed. Please try again.
            </Text>
            <View className="flex-row space-x-3 w-full">
              <TouchableOpacity
                onPress={() => setShowFailureModal(false)}
                className="flex-1 bg-gray-600 py-3 rounded-lg"
              >
                <Text className="text-white font-semibold text-center">Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setShowFailureModal(false)
                  handleRetryPayment()
                }}
                className="flex-1 bg-yellow-400 py-3 rounded-lg"
              >
                <Text className="text-black font-semibold text-center">Retry Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}
