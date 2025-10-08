"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSelector } from "react-redux";
import type { RootState } from "../../../../store/store";
import Toast from "react-native-toast-message";
import { API_CONFIG } from "../../../../constants/config";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

interface OrderItem {
  itemId: string;
  name: string;
  brand: string;
  visuals: { dataURL: string }[];
  pricePaid: number;
  mrp: number;
  quantity: number;
  size: string;
  color: string;
}

interface Order {
  id: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  billAmount: number;
  created: string;
  items: OrderItem[];
  deliveryPartner?: { name: string; phone: string };
  nickname: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  isCancelled: boolean;
}

const cancelReasons = [
  "Changed my mind",
  "Found better price elsewhere",
  "Ordered by mistake",
  "Delivery taking too long",
  "Others",
];
("/");
export default function OrderTrackingPage() {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setloading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);

  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { isAuthenticated, isLoading, token } = useSelector(
    (state: RootState) => state.auth
  );

  useEffect(() => {
    if (!isAuthenticated && !isLoading) return;
    if (!isAuthenticated && isLoading) {
      router.replace("/auth/login");
    }
    if (id) {
      fetchOrderDetails();
    }
  }, [id, isAuthenticated, isLoading]);

  useEffect(() => {
    if (order) {
      // Calculate time left for cancellation (5 minutes from order date)
      const cancelDeadline = new Date(order.created).getTime() + 5 * 60 * 1000;
      const now = Date.now();
      const remaining = Math.max(0, cancelDeadline - now);
      setTimeLeft(remaining);

      if (remaining > 0) {
        const timer = setInterval(() => {
          const newRemaining = Math.max(0, cancelDeadline - Date.now());
          setTimeLeft(newRemaining);
        }, 1000);

        return () => clearInterval(timer);
      }
    }
  }, [order]);

  const fetchOrderDetails = async () => {
    setloading(true);
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/orders/${id}`, {
        headers: {
          Authorization: `${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setOrder(data);
      } else if (response.status === 404) {
        Toast.show({ type: "error", text1: "Order not found" });
        router.push("/orders");
      } else {
        Toast.show({ type: "error", text1: "Failed to load order details" });
      }
    } catch (error) {
      console.error("Error fetching order details:", error);
      Toast.show({ type: "error", text1: "Failed to load order details" });
    } finally {
      setloading(false);
    }
  };

  const handlePayNow = async () => {
    try {
      const response = await fetch(
        `${API_CONFIG.BACKEND_URL}/orders/${id}/pay`,
        {
          headers: {
            Authorization: `${token}`,
          },
        }
      );

      if (response.status === 302) {
        const data = await response.json();
        // Handle payment redirect in React Native
        Toast.show({ type: "info", text1: "Redirecting to payment..." });
      } else {
        Toast.show({ type: "error", text1: "Failed to initiate payment" });
      }
    } catch (error) {
      console.error("Error initiating payment:", error);
      Toast.show({ type: "error", text1: "Failed to initiate payment" });
    }
  };

  const confirmCancelOrder = async () => {
    if (!cancelReason.trim()) {
      Toast.show({
        type: "error",
        text1: "Please select a reason for cancellation",
      });
      return;
    }

    try {
      const response = await fetch(
        `${API_CONFIG.BACKEND_URL}/orders/${id}/cancel`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${token}`,
          },
        }
      );
      if (!response.ok) {
        throw new Error("Failed to cancel order");
      }
      Toast.show({ type: "success", text1: "Order cancelled successfully!" });
      router.push("/orders");
    } catch (error) {
      Toast.show({
        type: "error",
        text1: "Failed to cancel order. Please try again.",
      });
    }
  };

  const getStatusSteps = () => {
    const steps = [
      {
        key: "PLACED",
        label: "Placed",
        completed:
          order?.status === "PLACED" ||
          order?.status === "RECEIVED" ||
          order?.status === "PACKED" ||
          order?.status === "ON_THE_WAY" ||
          order?.status === "DELIVERED",
        active: order?.status === "PENDING",
      },
      {
        key: "RECEIVED",
        label: "Received",
        completed:
          order?.status === "RECEIVED" ||
          order?.status === "PACKED" ||
          order?.status === "ON_THE_WAY" ||
          order?.status === "DELIVERED",
      },
      {
        key: "PACKED",
        label: "Packed",
        completed:
          order?.status === "PACKED" ||
          order?.status === "ON_THE_WAY" ||
          order?.status === "DELIVERED",
        active: order?.status === "PACKED",
      },
      {
        key: "ON_THE_WAY",
        label: "On the way",
        completed: order?.status === "DELIVERED",
        active: order?.status === "ON_THE_WAY",
      },
      {
        key: "DELIVERED",
        label: "Delivered",
        completed: order?.status === "DELIVERED",
        active: order?.status === "DELIVERED",
      },
    ];
    return steps;
  };

  const formatTime = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const formatAddress = (order: Order) => {
    const parts = [
      order.line1,
      order.city,
      order.state,
      order.postalCode,
    ].filter(Boolean);
    return parts.join(", ");
  };

  const getStatusMessage = () => {
    if (order?.isCancelled) return "Your Order has been cancelled";
    switch (order?.status) {
      case "PACKED":
        return "Your Order is Getting Packed!";
      case "ON_THE_WAY":
        return "Your Order is On the Way!";
      case "DELIVERED":
        return "Your Order is Delivered!";
      case "PENDING":
        return "Your Order is Being Processed!";
      default:
        return "Your Order is Being Processed!";
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="min-h-screen bg-[#171717] text-white">
        <View className="my-5 px-5 flex-row justify-between">
          <View />
          <TouchableOpacity className="flex-row items-center font-bold bg-white px-3 py-1 rounded-md">
            <MaterialIcons name="headset-mic" size={16} color="black" />
            <Text className="text-black text-sm font-bold ml-2">Help</Text>
          </TouchableOpacity>
        </View>

        <View className="flex-1 items-center justify-center py-20">
          <ActivityIndicator size="large" color="#FBBF24" />
          <Text className="text-gray-400 mt-2">Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!order) {
    return (
      <SafeAreaView className="min-h-screen bg-[#171717] text-white flex-1 items-center justify-center">
        <View className="text-center">
          <Text className="text-xl font-semibold mb-2 text-white">
            Order not found
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/orders")}
            className="bg-yellow-400 px-6 py-3 rounded-lg"
          >
            <Text className="text-black font-semibold">Back to Orders</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="min-h-screen bg-[#171717] text-white">
      <ScrollView>
        {/* Header - matching web design */}
        <View className="my-5 px-5 flex-row justify-between">
          <View />
          <TouchableOpacity className="flex-row items-center font-bold bg-white px-3 py-1 rounded-md">
            <MaterialIcons name="headset-mic" size={16} color="black" />
            <Text className="text-black text-sm font-bold ml-2">Help</Text>
          </TouchableOpacity>
        </View>

        {/* Order SVG Image */}
        <Image
          source={{ uri: "/order-tracking-illustration.png" }}
          className="w-full h-48"
          resizeMode="contain"
        />

        <ScrollView className="px-4 py-6">
          {/* Order Status Header */}
          <View className="mb-6">
            <Text className="text-xl font-bold text-center mb-4 text-white">
              {getStatusMessage()}
            </Text>

            <View className="flex-row items-start border border-gray-800 py-4 rounded-md px-2">
              <Ionicons
                name="location"
                size={16}
                color="#FBBF24"
                className="mt-1"
              />
              <View className="ml-2 flex-1">
                <Text className="text-sm text-white font-medium">
                  Delivering To {order.nickname}
                </Text>
                <Text className="text-xs text-gray-400 mt-1">
                  {formatAddress(order)}
                </Text>
                <View className="flex-row items-center justify-between mt-2">
                  <Text className="text-sm text-white">
                    Mobile: {order.phone}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {!order.isCancelled && (
            <>
              {/* Pay Online Banner */}
              {order.paymentStatus !== "COMPLETED" && (
                <View className="bg-[#1E1E1E] border-gray-800 rounded-lg p-4 mb-6 flex-row items-center justify-between">
                  <View>
                    <Text className="font-semibold mb-1 text-white">
                      Pay online for your order
                    </Text>
                    <Text className="text-sm text-gray-400">
                      ₹{order.billAmount}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={handlePayNow}
                    className="bg-yellow-400 px-6 py-2 rounded-lg"
                  >
                    <Text className="text-black font-semibold">Pay now</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Delivery Partner Info */}
              {order.deliveryPartner && order.status === "ON_THE_WAY" && (
                <View className="mb-6 border border-gray-800 rounded-md bg-[#1e1e1e] px-2 py-4">
                  <View className="flex-row items-center mb-2">
                    <View className="w-8 h-8 rounded-full bg-yellow-400 items-center justify-center">
                      <Text className="text-black text-sm font-bold">
                        {order.deliveryPartner.name.charAt(0)}
                      </Text>
                    </View>
                    <View className="ml-3">
                      <Text className="font-semibold text-white">
                        {order.deliveryPartner.name} is on the way to deliver
                        your order
                      </Text>
                      <Text className="text-sm text-gray-400">
                        {order.deliveryPartner.phone}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-sm text-gray-400">
                    Estimated Delivery Time: Soon
                  </Text>
                </View>
              )}

              {/* Order Status Stepper - matching web design */}
              <View className="mb-6">
                <Text className="font-semibold mb-4 text-white">
                  Order Status
                </Text>
                <View className="flex-row items-center justify-between relative">
                  {/* Progress Line */}
                  <View className="absolute top-4 left-4 right-4 h-0.5 bg-gray-600">
                    <View
                      className="h-full bg-green-400 transition-all duration-500"
                      style={{
                        width: `${
                          (getStatusSteps().filter(
                            (step) => step.active || step.completed
                          ).length -
                            1) *
                          25
                        }%`,
                      }}
                    />
                  </View>

                  {getStatusSteps().map((step, index) => (
                    <View
                      key={step.key + index}
                      className="flex-col items-center relative z-10"
                    >
                      <View
                        className={`w-8 h-8 rounded-full border-2 items-center justify-center mb-2 ${
                          step.completed
                            ? "bg-green-400 border-green-400"
                            : step.active
                            ? "bg-yellow-400 border-yellow-400"
                            : "bg-gray-600 border-gray-600"
                        }`}
                      >
                        {step.completed && (
                          <Ionicons name="checkmark" size={16} color="white" />
                        )}
                      </View>
                      <Text
                        className={`text-xs text-center ${
                          step.completed || step.active
                            ? "text-white"
                            : "text-gray-400"
                        }`}
                      >
                        {step.label}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Cancel Order */}
              {timeLeft > 0 &&
                order.status !== "DELIVERED" &&
                order.status !== "CANCELLED" && (
                  <View className="mb-6">
                    <View className="flex-row items-center border border-gray-800 py-3 px-2 bg-[#1e1e1e] justify-between">
                      <View>
                        <Text className="font-semibold text-white">
                          Cancel Your Order
                        </Text>
                        <Text className="text-sm text-gray-400">
                          You have {formatTime(timeLeft)} to cancel this order
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => setShowCancelModal(true)}
                        className="bg-red-600 px-4 py-2 rounded-lg"
                      >
                        <Text className="text-white font-semibold">
                          Cancel Order
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
            </>
          )}

          {/* Order Summary */}
          <View className="mb-6">
            <Text className="font-semibold mb-4 text-white">Order Summary</Text>
            <Text className="text-sm text-gray-400 mb-4">
              Order Id: {order.id}
            </Text>

            {order.items.map((item) => (
              <View key={item.itemId} className="flex-row items-center mb-4">
                <Image
                  source={{
                    uri:
                      item.visuals[0]?.dataURL ||
                      "/placeholder.svg?height=64&width=64",
                  }}
                  className="w-16 h-16 rounded-lg"
                />
                <View className="ml-3 flex-1">
                  <Text className="font-medium text-white">{item.brand}</Text>
                  <Text className="text-sm text-gray-300">{item.name}</Text>
                  <Text className="text-sm text-gray-400">
                    ₹{item.pricePaid} • Color: {item.color}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          {/* Billing Summary */}
          <View className="bg-[#1e1e1e] rounded-lg p-4">
            {/* Savings Banner */}
            <View className="mt-3 bg-[#1e1e1e] border border-dashed border-green-400 rounded-md px-4 py-2 mb-5">
              <View className="flex-row justify-between">
                <Text className="text-green-400">Your Total savings:</Text>
                <Text className="text-green-400">
                  ₹
                  {order.items.reduce(
                    (sum, item) => sum + (item.mrp - item.pricePaid),
                    0
                  )}
                </Text>
              </View>
            </View>

            <Text className="font-semibold mb-4 text-white">
              Billing Summary
            </Text>
            <View className="space-y-2">
              <View className="flex-row justify-between">
                <Text className="text-gray-400">Subtotal</Text>
                <Text className="text-white">₹{order.billAmount}</Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-gray-400">Payment Method</Text>
                <Text className="text-white">
                  {order.paymentMethod === "CASH_ON_DELIVERY"
                    ? "Cash on Delivery"
                    : "Online Payment"}
                </Text>
              </View>
              <View className="border-t border-gray-700 pt-2 mt-2">
                <View className="flex-row justify-between">
                  <Text className="text-white font-semibold text-lg">
                    Total
                  </Text>
                  <Text className="text-white font-semibold text-lg">
                    ₹{order.billAmount}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Cancel Order Modal - matching web design */}
        <Modal visible={showCancelModal} transparent animationType="fade">
          <View className="flex-1 bg-black/50 items-center justify-center px-4">
            <View className="bg-gray-800 rounded-lg p-6 w-full max-w-sm">
              <Text className="text-lg font-semibold text-white mb-4">
                Cancel Order
              </Text>
              <Text className="text-gray-300 mb-4">
                Please select a reason for cancellation:
              </Text>

              <View className="mb-6">
                {cancelReasons.map((reason) => (
                  <TouchableOpacity
                    key={reason}
                    onPress={() => setCancelReason(reason)}
                    className="flex-row items-center mb-3"
                  >
                    <View
                      className={`w-4 h-4 rounded-full border-2 mr-3 items-center justify-center ${
                        cancelReason === reason
                          ? "border-red-400 bg-red-400"
                          : "border-gray-400"
                      }`}
                    >
                      {cancelReason === reason && (
                        <View className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </View>
                    <Text className="text-white text-sm">{reason}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View className="flex-row space-x-3">
                <TouchableOpacity
                  onPress={() => setShowCancelModal(false)}
                  className="flex-1 bg-gray-600 py-3 rounded-lg"
                >
                  <Text className="text-white font-semibold text-center">
                    Keep Order
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={confirmCancelOrder}
                  className="flex-1 bg-red-600 py-3 rounded-lg"
                >
                  <Text className="text-white font-semibold text-center">
                    Cancel Order
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}
