"use client"

import { useState, useCallback, useRef } from "react"
import { View, Text, SafeAreaView, TouchableOpacity, ActivityIndicator, FlatList } from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { SlidersHorizontal, ArrowUpDown, ArrowLeft } from "lucide-react-native"
import { useProductsSearch } from "../hooks/useProductsSearch"
import FilterDrawer from "../components/search/FilterDrawer"
import SortModal from "../components/search/SortModal"
import { SmallProductCard } from "../components/home/SmallProductCard"

export default function SearchScreen() {
    const {  text = "" } = useLocalSearchParams()
    const router = useRouter()
    const scrollLock = useRef(false)
    const [showFilterDrawer, setShowFilterDrawer] = useState(false)
    const [showSortModal, setShowSortModal] = useState(false)
    const [sortBy, setSortBy] = useState<"REL" | "ASC" | "DSC">("REL")
    const [appliedFilters, setAppliedFilters] = useState<{
        [key: string]: string[] | undefined
    }>({})

    const { data, loading, loadingMore, error, loadMore } = useProductsSearch({
        searchText: String(text),
        pageSize: 6,
        filters: appliedFilters,
        sortType: sortBy,
        scrollLock,
    })

    const handleSortChange = (newSort: "REL" | "ASC" | "DSC") => {
        setSortBy(newSort)
    }

    const handleFiltersApply = (newFilters: {
        [key: string]: string[] | undefined
    }) => {
        setAppliedFilters(newFilters)
    }

    const products = data?.products || []

    const handleLoadMore = useCallback(() => {
        if (scrollLock.current) return
        if (!loadingMore && !loading && data && products.length < data.total) {
            scrollLock.current = true
            loadMore(products.length)
        }
    }, [products.length, data, loadMore, loadingMore, loading])

    const renderProduct = ({ item }: { item: any }) => (
        <View className="w-1/2 p-2">
            <SmallProductCard {...item} />
        </View>
    )

    const renderLoadingGrid = () => (
        <View className="flex-row flex-wrap px-4 mt-4">
            {[...Array(6)].map((_, idx) => (
                <View key={idx} className="w-1/2 p-2">
                    <View className="bg-[#242424] rounded-lg p-3 animate-pulse">
                        <View className="w-full h-48 bg-gray-700 rounded-md mb-2" />
                        <View className="h-4 bg-gray-700 rounded mb-1" />
                        <View className="h-3 bg-gray-700 rounded w-3/4" />
                    </View>
                </View>
            ))}
        </View>
    )

    if (error) {
        return (
            <>
                <SafeAreaView className="flex-1">
                    <View className="flex-1 justify-center items-center p-4">
                        <Text className="text-red-400 mb-4 text-center">Failed to load search results</Text>
                        <TouchableOpacity onPress={() => router.back()} className="bg-[#FFF100] px-4 py-2 rounded-lg">
                            <Text className="text-black font-medium">Go Back</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </>
        )
    }

    return (
            <SafeAreaView className="flex-1">
                <View className="flex-1">
                    {/* Header */}
                    <View className="flex-row items-center px-4 py-3 border-b border-gray-800">
                        <TouchableOpacity onPress={() => router.back()} className="mr-4">
                            <ArrowLeft size={24} color="#ffffff" />
                        </TouchableOpacity>
                        <Text className="text-white text-lg font-semibold flex-1">Search Results</Text>
                    </View>

                    {loading && !data ? (
                        renderLoadingGrid()
                    ) : (
                        <>
                            {/* Search Results Header */}
                            <View className="px-4 py-3 border-b border-gray-800">
                                <Text className="text-gray-400 text-sm">
                                    {data?.total || 0} results {text ? `for "${text}"` : ""}
                                </Text>
                            </View>

                            {/* Sort and Filter Bar */}
                            <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-800">
                                <TouchableOpacity
                                    onPress={() => setShowSortModal(true)}
                                    className="flex-row items-center space-x-2"
                                    activeOpacity={0.7}
                                >
                                    <ArrowUpDown size={20} color="#ffffff" />
                                    <Text className="text-white ml-2">Sort</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => setShowFilterDrawer(true)}
                                    className="flex-row items-center space-x-2"
                                    activeOpacity={0.7}
                                >
                                    <SlidersHorizontal size={20} color="#ffffff" />
                                    <Text className="text-white ml-2">Filter</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Products Grid */}
                            {products.length > 0 ? (
                                <FlatList
                                    data={products}
                                    renderItem={renderProduct}
                                    numColumns={2}
                                    keyExtractor={(item, index) => `${item.code}-${index}`}
                                    contentContainerStyle={{ paddingBottom: 100 }}
                                    onEndReached={handleLoadMore}
                                    onEndReachedThreshold={0.1}
                                    ListFooterComponent={
                                        loadingMore ? (
                                            <View className="py-4">
                                                <ActivityIndicator size="large" color="#FFF100" />
                                            </View>
                                        ) : null
                                    }
                                />
                            ) : (
                                <View className="flex-1 justify-center items-center p-4">
                                    <Text className="text-gray-400 text-lg text-center">No products found</Text>
                                    <Text className="text-gray-500 text-sm mt-2 text-center">Try adjusting your search or filters</Text>
                                </View>
                            )}
                        </>
                    )}

                    {/* Filter Drawer */}
                    <FilterDrawer
                        visible={showFilterDrawer}
                        filters={data?.filters || {}}
                        appliedFilters={appliedFilters}
                        onFiltersApply={handleFiltersApply}
                        onClose={() => setShowFilterDrawer(false)}
                    />

                    {/* Sort Modal */}
                    <SortModal
                        visible={showSortModal}
                        currentSort={sortBy}
                        onSortChange={handleSortChange}
                        onClose={() => setShowSortModal(false)}
                    />
                </View>
            </SafeAreaView>
    )
}
