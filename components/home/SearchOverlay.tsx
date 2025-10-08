"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  Image,
  ActivityIndicator,
  FlatList,
} from "react-native"
import { ArrowLeft, Search } from "lucide-react-native"
import { useRouter } from "expo-router"
import { API_CONFIG } from "../../constants/config"

interface SearchableProduct {
  code: string
  name: string
  visuals: Array<{ dataURL: string }>
}

interface Category {
  id: string
  name: string
  subcategories: Array<{ image?: string }>
}

interface EnhancedSearchOverlayProps {
  onClose: () => void
}

const popularSearches = ["Women's kurti", "Men's shirt", "Women's kurta", "Casual wear", "Formal shirts", "Ethnic wear"]

export default function EnhancedSearchOverlay({ onClose }: EnhancedSearchOverlayProps) {
  const [searchText, setSearchText] = useState("")
  const [products, setProducts] = useState<SearchableProduct[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const router = useRouter()

  const backendUrl = API_CONFIG.BACKEND_URL

  useEffect(() => {
    if (searchText.trim().length > 0) {
      fetchAutoComplete(searchText)
    } else {
      setProducts([])
    }
  }, [searchText])

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchAutoComplete = async (searchText: string) => {
    if (!backendUrl) return

    try {
      setLoading(true)
      const response = await fetch(`${backendUrl}/products/autocomplete?q=${encodeURI(searchText)}`)
      if (response.ok) {
        const data = await response.json()
        setProducts(data)
      }
    } catch (error) {
      console.error("Search autocomplete error:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    if (!backendUrl) {
      console.log("[v0] Backend URL not configured")
      setCategoriesLoading(false)
      return
    }

    try {
      setCategoriesLoading(true)
      console.log("[v0] Fetching categories from:", `${backendUrl}/categories`)
      const response = await fetch(`${backendUrl}/categories`)
      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Categories response:", data)
        setCategories(data)
      } else {
        console.log("[v0] Categories fetch failed with status:", response.status)
      }
    } catch (error) {
      console.error("Categories fetch error:", error)
    } finally {
      setCategoriesLoading(false)
    }
  }

  const handleSearch = (text: string) => {
    if (text.trim().length > 0) {
      router.push(`/search?text=${encodeURIComponent(text)}`)
    } else {
      router.push(`/search`)
    }
    onClose()
  }

  const handleCategoryClick = (categoryId: string) => {
    router.push(`/search?category=${categoryId}`)
    onClose()
  }

  const handlePopularSearchClick = (searchTerm: string) => {
    router.push(`/search?text=${encodeURIComponent(searchTerm)}`)
    onClose()
  }

  const handleProductClick = (productCode: string) => {
    router.push(`/product/${productCode}`)
    onClose()
  }

  const renderPopularSearchPill = ({ item }: { item: string }) => (
    <TouchableOpacity
      onPress={() => handlePopularSearchClick(item)}
      className="bg-zinc-800 px-4 py-2 rounded-full mr-3 border border-gray-600"
    >
      <Text className="text-white text-sm">{item}</Text>
    </TouchableOpacity>
  )

  const renderCategoryItem = ({ item }: { item: Category }) => (
    <TouchableOpacity onPress={() => handleCategoryClick(item.id)} className="items-center mr-4">
      <View className="w-16 h-16 rounded-full overflow-hidden bg-zinc-800 items-center justify-center">
        {item.subcategories && item.subcategories.length > 0 && item.subcategories[0]?.image ? (
          <Image
            source={{
              uri: item.subcategories[0].image,
            }}
            className="w-full h-full"
            resizeMode="cover"
            onError={() => console.log("[v0] Failed to load category image:", item.name)}
          />
        ) : (
          <View className="w-full h-full bg-zinc-700 items-center justify-center">
            <Text className="text-white text-xs">{item.name.charAt(0)}</Text>
          </View>
        )}
      </View>
      <Text className="text-white text-sm text-center mt-2 max-w-[64px]" numberOfLines={2}>
        {item.name}
      </Text>
    </TouchableOpacity>
  )

  return (
    <Modal visible={true} animationType="slide" presentationStyle="fullScreen">
      <SafeAreaView className="flex-1 bg-[#1e1e1e]">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-800">
          <TouchableOpacity onPress={onClose}>
            <ArrowLeft color="white" size={24} />
          </TouchableOpacity>
          <View className="flex-1" />
          <View className="flex-1" />
        </View>

        {/* Search Input */}
        <View className="px-4 py-4">
          <View className="relative">
            <View className="absolute left-3 top-1/2 z-10" style={{ transform: [{ translateY: -10 }] }}>
              <Search color="#9CA3AF" size={20} />
            </View>
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={() => handleSearch(searchText)}
              placeholder="Search clothes, brands"
              placeholderTextColor="#9CA3AF"
              className="w-full pl-10 pr-4 py-3 bg-[#111111] border border-gray-600 rounded-lg text-white"
              autoFocus={true}
              returnKeyType="search"
            />
          </View>
        </View>

        <ScrollView className="flex-1">
          {/* Popular Searches */}
          <View className="px-4 mb-6">
            <Text className="text-white font-medium mb-3">Popular searches</Text>
            <FlatList
              data={popularSearches}
              renderItem={renderPopularSearchPill}
              keyExtractor={(item, index) => index.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 8 }}
            />
          </View>

          {/* Search Results or Categories */}
          {products.length > 0 ? (
            <View className="px-4">
              {products.map((product, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleProductClick(product.code)}
                  className="h-20 bg-[#2f2f2f] flex-row items-center rounded-2xl mb-2"
                >
                  <Image
                    source={{ uri: product.visuals[0]?.dataURL }}
                    className="h-16 w-16 rounded-xl ml-2"
                    resizeMode="cover"
                  />
                  <Text className="text-white px-4 flex-1" numberOfLines={2}>
                    {product.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View className="px-4">
              <Text className="text-white font-medium mb-3">Categories</Text>
              {!backendUrl ? (
                <View className="py-8">
                  <Text className="text-red-400 text-center">Backend URL not configured</Text>
                  <Text className="text-gray-400 text-center text-sm mt-2">
                    Please set EXPO_PUBLIC_BACKEND_URL environment variable
                  </Text>
                </View>
              ) : categoriesLoading ? (
                <View className="flex-row justify-center py-8">
                  <ActivityIndicator size="large" color="#FFF100" />
                </View>
              ) : categories.length === 0 ? (
                <View className="py-8">
                  <Text className="text-gray-400 text-center">No categories found</Text>
                  <TouchableOpacity
                    onPress={fetchCategories}
                    className="mt-4 bg-zinc-800 px-4 py-2 rounded-lg self-center"
                  >
                    <Text className="text-white text-sm">Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <FlatList
                  data={categories}
                  renderItem={renderCategoryItem}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 16 }}
                />
              )}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}