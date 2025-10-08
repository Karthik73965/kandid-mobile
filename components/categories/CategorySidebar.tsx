import { View, Text, TouchableOpacity, ScrollView, Image } from "react-native"

interface Category {
  id: string
  name: string
  subcategories: any[]
}

interface CategorySidebarProps {
  categories: Category[]
  selectedCategory: string
  onCategorySelect: (categoryId: string) => void
}

export default function CategorySidebar({ categories, selectedCategory, onCategorySelect }: CategorySidebarProps) {
  return (
    <View className="w-24 ml-4 h-full bg-[#252525] rounded-2xl">
      <ScrollView className="flex-1 py-4" showsVerticalScrollIndicator={false}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            onPress={() => onCategorySelect(category.id)}
            className="w-full py-3 mb-2 items-center"
          >
            <View
              className={`w-full items-center ${selectedCategory === category.id ? "border-l-2 border-white" : ""}`}
            >
              <View className="w-12 h-12 rounded-lg overflow-hidden mb-1">
                <Image
                  source={{ uri: category.subcategories[0]?.image }}
                  className="w-full h-full"
                  resizeMode="cover"
                />
              </View>
              <Text
                className={`text-center text-xs leading-tight ${
                  selectedCategory === category.id ? "text-white font-medium" : "text-gray-300"
                }`}
              >
                {category.name}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )
}
