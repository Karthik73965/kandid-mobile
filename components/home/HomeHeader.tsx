"use client"

import { useEffect, useState } from "react"
import { View, Text, TouchableOpacity, Image, Modal, ScrollView } from "react-native"
import { useSelector } from "react-redux"
import { useRouter, usePathname } from "expo-router"
import { ChevronDown, Loader2 } from "lucide-react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { API_CONFIG } from "../../constants/config"
import type { RootState } from "../../store/store"

interface CustomerAddress {
  id: number
  nickname: string
  line1: string
  city: string
}

interface CartProduct {
  id: string
  quantity: number
  product_id?: string
  product?: {
    id: string
    name: string
    price: number
  }
}

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const [addresses, setAddresses] = useState<CustomerAddress[]>([])
  const [cartCount, setCartCount] = useState(0)
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false)
  const [isLoadingCart, setIsLoadingCart] = useState(false)

  const { isAuthenticated, isLoading, token } = useSelector((state: RootState) => state.auth)

  console.log("[Header] Render - isLoading:", isLoading, "isAuthenticated:", isAuthenticated, "token:", !!token)

  const setAddress = async (id: string) => {
    try {
      await AsyncStorage.setItem("address_id", id)
      console.log("[Header] Address saved to AsyncStorage:", id)
    } catch (error) {
      console.error("[Header] Error saving address:", error)
    }
  }

  const getStoredAddressId = async (): Promise<string | null> => {
    try {
      const storedId = await AsyncStorage.getItem("address_id")
      console.log("[Header] Retrieved stored address ID:", storedId)
      return storedId
    } catch (error) {
      console.error("[Header] Error getting stored address:", error)
      return null
    }
  }

  useEffect(() => {
    console.log("[Header] useEffect triggered - isLoading:", isLoading, "isAuthenticated:", isAuthenticated)

    if (!isLoading) {
      if (!isAuthenticated) {
        console.log("[Header] User not authenticated, clearing data")
        setAddresses([])
        setSelectedAddressId(null)
        setCartCount(0)
        AsyncStorage.removeItem("address_id").catch(console.error)
      } else if (isAuthenticated && token) {
        console.log("[Header] User authenticated, fetching data")
        fetchAddresses()
        fetchCartItems()
      }
    }
  }, [isLoading, isAuthenticated, token])

  const fetchAddresses = async () => {
    if (isLoadingAddresses) {
      console.log("[Header] Address fetch already in progress, skipping")
      return
    }

    setIsLoadingAddresses(true)
    console.log("[Header] Starting address fetch...")

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => {
        console.log("[Header] Address fetch timeout triggered")
        controller.abort()
      }, 15000) // 15 second timeout

      console.log("[Header] Making address API request to:", `${API_CONFIG.BACKEND_URL}/address`)
      
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/address`, {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      console.log("[Header] Address API response status:", response.status)

      if (response.ok) {
        const data = await response.json()
        console.log("[Header] Address data received:", JSON.stringify(data, null, 2))
        
        const addressArray = Array.isArray(data) ? data : (data.addresses || [])
        setAddresses(addressArray)
        console.log("[Header] Addresses set, count:", addressArray.length)

        if (addressArray.length > 0) {
          const savedAddressId = await getStoredAddressId()
          const savedAddress = savedAddressId ? 
            addressArray.find((addr: CustomerAddress) => addr.id === Number(savedAddressId)) : null

          if (savedAddress) {
            console.log("[Header] Using saved address:", savedAddress.id)
            setSelectedAddressId(savedAddress.id)
          } else {
            console.log("[Header] Using first address as default:", addressArray[0].id)
            setSelectedAddressId(addressArray[0].id)
            await setAddress(addressArray[0].id.toString())
          }
        } else {
          console.log("[Header] No addresses available")
          setSelectedAddressId(null)
        }
      } else if (response.status === 401) {
        console.error("[Header] Address fetch unauthorized - token may be invalid")
        setAddresses([])
      } else if (response.status === 404) {
        console.log("[Header] No addresses found (404)")
        setAddresses([])
      } else {
        const errorText = await response.text().catch(() => 'Unknown error')
        console.error("[Header] Address fetch failed with status:", response.status, "Error:", errorText)
        setAddresses([])
      }
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.error("[Header] Address fetch aborted due to timeout")
      } else {
        console.error("[Header] Address fetch error:", error.message || error)
      }
      setAddresses([])
    } finally {
      setIsLoadingAddresses(false)
      console.log("[Header] Address fetch completed")
    }
  }

  const fetchCartItems = async () => {
    if (!isAuthenticated || !token) {
      console.log("[Header] Cannot fetch cart - not authenticated")
      return
    }

    if (isLoadingCart) {
      console.log("[Header] Cart fetch already in progress, skipping")
      return
    }

    setIsLoadingCart(true)
    console.log("[Header] Starting cart fetch...")

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => {
        console.log("[Header] Cart fetch timeout triggered")
        controller.abort()
      }, 15000) // 15 second timeout

      console.log("[Header] Making cart API request to:", `${API_CONFIG.BACKEND_URL}/cart`)

      const response = await fetch(`${API_CONFIG.BACKEND_URL}/cart`, {
        method: 'GET',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      console.log("[Header] Cart API response status:", response.status)

      if (response.ok) {
        const data = await response.json()
        console.log("[Header] Cart data received:", JSON.stringify(data, null, 2))
        
        const cartArray = Array.isArray(data) ? data : (data.items || data.cart_items || [])
        const itemCount = cartArray.length
        
        setCartCount(itemCount)
        console.log("[Header] Cart count set to:", itemCount)
        
        // Log individual cart items for debugging
        cartArray.forEach((item: CartProduct, index: number) => {
          console.log(`[Header] Cart item ${index + 1}:`, {
            id: item.id,
            product_id: item.product_id,
            quantity: item.quantity,
            product_name: item.product?.name || 'Unknown'
          })
        })
        
      } else if (response.status === 401) {
        console.error("[Header] Cart fetch unauthorized - token may be invalid")
        setCartCount(0)
      } else if (response.status === 404) {
        console.log("[Header] No cart items found (404)")
        setCartCount(0)
      } else {
        const errorText = await response.text().catch(() => 'Unknown error')
        console.error("[Header] Cart fetch failed with status:", response.status, "Error:", errorText)
        setCartCount(0)
      }
    } catch (error: any) {
      if (error.name === "AbortError") {
        console.error("[Header] Cart fetch aborted due to timeout")
      } else {
        console.error("[Header] Cart fetch error:", error.message || error)
      }
      setCartCount(0)
    } finally {
      setIsLoadingCart(false)
      console.log("[Header] Cart fetch completed")
    }
  }

  // Function to manually update cart count (can be called from other components)
  const updateCartCount = (count: number) => {
    console.log("[Header] Manual cart count update:", count)
    setCartCount(count)
  }

  // Function to refresh cart data
  const refreshCart = () => {
    console.log("[Header] Manual cart refresh triggered")
    fetchCartItems()
  }

  // Function to refresh addresses
  const refreshAddresses = () => {
    console.log("[Header] Manual address refresh triggered")
    fetchAddresses()
  }

  if (isLoading) {
    console.log("[Header] Rendering loading state")
    return (
      <View className="flex-row justify-between items-center bg-[#171717] px-3 py-3 h-[55px] md:h-[60px] w-full max-w-[430px] mx-auto">
        <View className="flex-1 flex-row items-center justify-center">
          <Loader2 size={16} color="white" className="animate-spin mr-2" />
          <Text className="text-white text-sm">Loading...</Text>
        </View>
      </View>
    )
  }

  const handleWishlist = () => {
    console.log("[Header] Navigating to wishlist")
    router.push("/wishlist")
  }

  const handleCartClick = () => {
    console.log("[Header] Navigating to cart, current count:", cartCount)
    router.push("/cart")
  }

  const handleAddressSelect = async (address: CustomerAddress) => {
    console.log("[Header] Address selected:", address.id, address.nickname)
    setSelectedAddressId(address.id)
    await setAddress(address.id.toString())
    setIsDropdownOpen(false)
  }

  const selectedAddress = addresses.find((addr) => addr.id === selectedAddressId)
  console.log("[Header] Rendering header, selected address:", selectedAddress?.id, selectedAddress?.nickname)

  return (
    <>
      <View className="flex-row justify-between items-center bg-[#171717] px-3 py-3 h-[55px] md:h-[60px] w-full max-w-[430px] mx-auto">
        
        {/* Main Content Area */}
        <View className="flex-1 flex-col pr-4">
          {/* Delivery Time */}
          <View className="flex-row items-center">
            <Text className="text-yellow-400 text-sm md:text-base font-inter">Delivery In </Text>
            <Image source={require("../../assets/flash.png")} className="w-5 h-5" />
            <Text className="text-white text-lg md:text-xl font-noto-sans leading-none ml-1">60 mins</Text>
          </View>

          {/* Address Section */}
          {addresses.length > 0 && isAuthenticated ? (
            <TouchableOpacity
              onPress={() => {
                console.log("[Header] Opening address dropdown")
                setIsDropdownOpen(true)
              }}
              className="w-full flex-row items-center bg-transparent mt-1"
            >
              <View className="flex-1 max-w-[280px]">
                <Text className="text-white text-sm md:text-base" numberOfLines={1}>
                  {selectedAddress?.nickname || "Select Address"}
                  <Text className="text-gray-500"> - </Text>
                  <Text className="text-gray-500">
                    {selectedAddress?.line1 || "No address selected"}
                  </Text>
                </Text>
              </View>
              <ChevronDown size={16} color="#6B7280" className="ml-1" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                if (isAuthenticated && token) {
                  console.log("[Header] Navigating to add address")
                  router.push("/address/add")
                } else {
                  console.log("[Header] Navigating to login")
                  router.push("/auth/login")
                }
              }}
              className="mt-1"
            >
              <Text className="text-sm md:text-base text-white">
                Click here to{" "}
                <Text className="text-yellow-400">
                  {isAuthenticated && token ? "add address" : "signup/login"}
                </Text>
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Action Icons */}
        <View className="flex-row gap-x-4 items-center">
          {/* Wishlist Icon */}
          <TouchableOpacity onPress={handleWishlist}>
            <Image source={require("../../assets/favourite.png")} className="w-6 h-6 md:w-7 md:h-7" />
          </TouchableOpacity>

          {/* Cart Icon with Badge */}
          <TouchableOpacity onPress={handleCartClick} className="relative">
            {cartCount > 0 && (
              <View className="absolute -top-1.5 -right-1.5 z-10 bg-[#E04F5F] rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                <Text className="text-white text-[10px] font-semibold">
                  {cartCount > 99 ? '99+' : cartCount}
                </Text>
              </View>
            )}
            <Image source={require("../../assets/cart.png")} className="w-6 h-6 md:w-7 md:h-7" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Address Selection Modal */}
      <Modal
        visible={isDropdownOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          console.log("[Header] Closing address dropdown")
          setIsDropdownOpen(false)
        }}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50 justify-center items-center"
          activeOpacity={1}
          onPress={() => setIsDropdownOpen(false)}
        >
          <View className="bg-[#171717] border border-gray-600 rounded-md shadow-lg min-w-[280px] max-w-[350px] mx-4">
            <View className="px-3 py-2 border-b border-gray-700">
              <Text className="text-white font-semibold text-base">Select Address</Text>
            </View>
            <ScrollView className="max-h-[300px]">
              {addresses.map((address) => (
                <TouchableOpacity
                  key={address.id}
                  onPress={() => handleAddressSelect(address)}
                  className={`px-3 py-3 border-b border-gray-700 last:border-b-0 ${
                    selectedAddressId === address.id ? 'bg-gray-800' : ''
                  }`}
                >
                  <Text className="text-white text-sm md:text-base font-medium">
                    {address.nickname}
                  </Text>
                  <Text className="text-gray-400 text-sm mt-1" numberOfLines={2}>
                    {address.line1}, {address.city}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => {
                setIsDropdownOpen(false)
                router.push("/address/add")
              }}
              className="px-3 py-3 border-t border-gray-700"
            >
              <Text className="text-yellow-400 text-center text-sm font-medium">
                + Add New Address
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  )
}