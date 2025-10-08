import React, { useEffect, useState } from "react";
import { View, Text, Image, TouchableOpacity, FlatList } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { API_CONFIG } from "../../constants/config";

interface Subcategory {
  id: string;
  name: string;
  image: string;
}

interface Category {
  id: string;
  name: string;
  subcategories: Subcategory[];
}

interface CategoryResponse {
  [categoryName: string]: Array<{
    [subcategoryName: string]: string;
  }>;
}

export default function CategoriesSection({ gender }: { gender?: string }) {
  const backendUrl =API_CONFIG.BACKEND_URL
  const [categories, setCategories] = useState<Category[]>([]);
  const navigation = useNavigation<any>();

  const fetchCategories = async () => {
    try {
      const res = await fetch(
        `${backendUrl}/products/categories?gender=${gender}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) throw new Error("Failed to fetch categories");

      const data: CategoryResponse = await res.json();

      const transformedCategories: Category[] = Object.entries(data).map(
        ([categoryName, subcategoriesArray]) => {
          const subcategories: Subcategory[] = subcategoriesArray.map(
            (subcat, index) => {
              const [name, image] = Object.entries(subcat)[0];
              return {
                id: `${categoryName.toLowerCase()}-${name
                  .toLowerCase()
                  .replace(/\s+/g, "-")}-${index}`,
                name,
                image,
              };
            }
          );

          return {
            id: categoryName.toLowerCase().replace(/\s+/g, "-"),
            name: categoryName,
            subcategories,
          };
        }
      );

      setCategories(transformedCategories);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [gender]);

  return (
    <View className="px-3 py-3">
      <Text className="text-white text-xl md:text-2xl font-roboto mb-3">
        Categories
      </Text>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingRight: 20 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("Search", {
                category: item.name,
                gender: gender,
              })
            }
            className="flex flex-col items-center w-20 mx-2"
          >
            <View className="w-16 h-16 md:w-17 md:h-17 rounded-full border-2 border-white overflow-hidden">
              <Image
                source={{
                  uri: item.subcategories[0]?.image || "/placeholder.png",
                }}
                className="w-full h-full"
                resizeMode="cover"
              />
            </View>
            <Text className="text-xs md:text-sm font-inter text-white mt-2 text-center">
              {item.name}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
