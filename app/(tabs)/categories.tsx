"use client";

import React, { useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CategorySidebar from "../../components/categories/CategorySidebar";
import CategoryGrid from "../../components/categories/CategoryGrid";
import { useCategories } from "../../hooks/useCategories";

type MainTab = "MAN" | "WOMAN";

export default function CategoriesPage() {
  const [selectedTab, setSelectedTab] = useState<MainTab>("MAN");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  const genderParam =
    selectedTab === "WOMAN" ? "WOMAN" : selectedTab === "MAN" ? "WOMAN" : "";
  const { categories, loading, error } = useCategories(genderParam);

  // Set first category as selected when categories load
  React.useEffect(() => {
    if (categories.length > 0 && !selectedCategory) {
      setSelectedCategory(categories[0].id);
    }
  }, [categories, selectedCategory]);

  const currentSubcategories =
    categories.find((cat) => cat.id === selectedCategory)?.subcategories || [];

  const renderTabButton = (tab: MainTab) => (
    <TouchableOpacity
      key={tab}
      onPress={() => {
        setSelectedTab(tab);
        setSelectedCategory("");
      }}
      className={`px-6 py-2 rounded-xl border-2 ${
        selectedTab === tab
          ? "border-yellow-300 bg-amber-300/10"
          : "border-gray-600"
      }`}
    >
      <Text
        className={`text-base ${
          selectedTab === tab ? "text-yellow-300 font-medium" : "text-gray-300"
        }`}
      >
        {tab}
      </Text>
    </TouchableOpacity>
  );

  const renderLoadingState = () => (
    <View className="flex-1 items-center justify-center">
      <ActivityIndicator size="large" color="#FFF100" />
      <Text className="text-gray-300 mt-4">Loading categories...</Text>
    </View>
  );

  const renderErrorState = () => (
    <View className="flex-1 items-center justify-center">
      <Text className="text-red-400 text-4xl mb-4">⚠️</Text>
      <Text className="text-white text-lg font-medium mb-2">
        Failed to load categories
      </Text>
      <Text className="text-gray-400 text-sm text-center px-4">{error}</Text>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-[#171717]">
      <View className="flex-1 px-4 pt-4">
        {/* Main Tabs */}
        <View className="flex-row justify-center py-4 space-x-4">
          {(["MAN", "WOMEN"] as MainTab[]).map(renderTabButton)}
        </View>

        {/* Content */}
        {loading ? (
          renderLoadingState()
        ) : error ? (
          renderErrorState()
        ) : (
          <View className="flex-1 flex-row gap-4">
            {/* Sidebar */}
            <CategorySidebar
              categories={categories}
              selectedCategory={selectedCategory}
              onCategorySelect={setSelectedCategory}
            />

            {/* Content Area */}
            <View className="flex-1 bg-[#252525] rounded-3xl mr-4">
              <CategoryGrid
                categoryName={
                  categories.find((cat) => cat.id === selectedCategory)?.name ||
                  ""
                }
                subcategories={currentSubcategories}
              />
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
