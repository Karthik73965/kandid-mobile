"use client"

import { useEffect } from "react"
import { View, Text, ScrollView } from "react-native"
import { useRouter } from "expo-router"
import { useSelector } from "react-redux"
import { useAppDispatch } from "../../hooks/hooks"
import { logoutUser } from "../../store/slices/authSlice"
import type { RootState } from "../../store/store"
import MenuItem from "../../components/ui/menuItem"

import Toast from "react-native-toast-message"
import {
  User,
  MapPin,
  ShoppingBag,
  HelpCircle,
  Phone,
  Info,
  LogOut,
  ExternalLink,
} from "lucide-react-native"

interface MenuItemData {
  id: string
  label: string
  icon: React.ComponentType<any>
  href: string
  isHighlighted?: boolean
}

const menuItems: MenuItemData[] = [
  {
    id: "profile",
    label: "Profile",
    icon: User,
    href: "/profile/profile",
  },
  {
    id: "address",
    label: "Address",
    icon: MapPin,
    href: "/profile/address",
  },
  {
    id: "orders",
    label: "My Orders",
    icon: ShoppingBag,
    href: "/profile/orders",
  },
  {
    id: "help",
    label: "Help Center",
    icon: HelpCircle,
    href: "/profile/help",
  },
  {
    id: "contact",
    label: "Contact Us",
    icon: Phone,
    href: "https://docs.google.com/forms/d/e/1FAIpQLScIL6_pKi9mhxoOe3SJv2-wG9LI5j31IHrB7x_I0T8pPEpaUA/viewform?usp=header",
  },
  {
    id: "about",
    label: "About Us",
    icon: Info,
    href: "/profile/help",
  },
  {
    id: "logout",
    label: "Logout",
    icon: LogOut,
    href: "/home",
  },
]

export default function Menu() {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { isAuthenticated, isLoading } = useSelector(
    (state: RootState) => state.auth
  )

  // Redirect if not authenticated
  useEffect(() => {
    if (isLoading && !isAuthenticated) {
      router.replace("/auth/login")
    }
  }, [isLoading, isAuthenticated, router])

  // Show loading until auth state is initialized
  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-white text-base">Loading...</Text>
      </View>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  const handleItemClick = async (href: string) => {
    if (href === "/home") {
      try {
        await dispatch(logoutUser()).unwrap()
        Toast.show({
          type: "success",
          text1: "Logged Out",
          text2: "You have been successfully logged out",
        })
        router.replace("/auth/login")
      } catch (error) {
        Toast.show({
          type: "error",
          text1: "Logout Failed",
          text2: "Please try again",
        })
      }
      return
    }

    if (href.startsWith("http")) {
      // Linking.openURL(href)
      return
    }

    router.push(href as any)
  }

  return (
    <ScrollView className="flex-1 pt-16 bg-[#171717] text-white">
      <View className="px-4 pb-6">
        <View className="space-y-2">
          {menuItems.map((item) => (
            <MenuItem
              key={item.id}
              id={item.id}
              label={item.label}
              href={item.href}
              Icon={item.icon}
              isHighlighted={item.isHighlighted}
              onClick={handleItemClick}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  )
}
