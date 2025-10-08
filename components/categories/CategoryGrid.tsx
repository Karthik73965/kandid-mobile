"use client"
import { View, Text, TouchableOpacity, Image, FlatList } from "react-native"
import { useRouter } from "expo-router"

interface Subcategory {
  id: string
  name: string
  image: string
}

interface CategoryGridProps {
  categoryName: string
  subcategories: Subcategory[]
}

export default function CategoryGrid({ categoryName, subcategories }: CategoryGridProps) {
  const router = useRouter()

  const renderSubcategory = ({ item }: { item: Subcategory }) => (
    <TouchableOpacity
      onPress={() => router.push(`/search?text=${item.name}`)}
      className="flex-1 items-center mx-2 mb-4"
      activeOpacity={0.7}
    >
      <View className="w-24 h-24 rounded-lg overflow-hidden mb-2">
        <Image source={{ uri: item.image }} className="w-full h-full" resizeMode="cover" />
      </View>
      <Text className="text-white text-sm font-medium text-center">{item.name}</Text>
    </TouchableOpacity>
  )

  const renderEmptyState = () => (
    <View className="flex-1 items-center justify-center py-12">
      <View className="items-center">
        <View className="w-16 h-16 mb-4 opacity-50">
          <Text className="text-gray-500 text-4xl text-center">📦</Text>
        </View>
        <Text className="text-gray-500 text-lg font-medium mb-2">No items found</Text>
        <Text className="text-gray-400 text-sm">This category is coming soon</Text>
      </View>
    </View>
  )

  return (
    <View className="flex-1">
      {subcategories.length > 0 ? (
        <FlatList
          data={subcategories}
          renderItem={renderSubcategory}
          keyExtractor={(item) => item.id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 12 }}
        />
      ) : (
        renderEmptyState()
      )}
    </View>
  )
}
