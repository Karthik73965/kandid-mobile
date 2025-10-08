"use client"

import { useState } from "react"
import { Modal, View, Text, TouchableOpacity, ScrollView, SafeAreaView } from "react-native"
import { X, ChevronDown, ChevronUp } from "lucide-react-native"

interface FilterDrawerProps {
    visible: boolean
    filters: { [key: string]: { [key: string]: number } }
    appliedFilters: { [key: string]: string[] | undefined }
    onFiltersApply: (filters: { [key: string]: string[] | undefined }) => void
    onClose: () => void
}

export default function FilterDrawer({ visible, filters, appliedFilters, onFiltersApply, onClose }: FilterDrawerProps) {
    const [localFilters, setLocalFilters] = useState(appliedFilters || {})
    const [expandedSections, setExpandedSections] = useState<{ [key: string]: boolean }>({})

    const toggleSection = (section: string) => {
        setExpandedSections((prev) => ({
            ...prev,
            [section]: !prev[section],
        }))
    }

    const handleFilterChange = (filterType: string, value: string) => {
        const currentValues = localFilters[filterType] || []
        const newValues = currentValues.includes(value)
            ? currentValues.filter((v: string) => v !== value)
            : [...currentValues, value]

        setLocalFilters({
            ...localFilters,
            [filterType]: newValues.length > 0 ? newValues : undefined,
        })
    }

    const clearAllFilters = () => {
        setLocalFilters({})
    }

    const handleApplyFilters = () => {
        onFiltersApply(localFilters)
        onClose()
    }

    const renderFilterSection = (title: string, filterKey: string, data: { [key: string]: number }) => {
        if (!data || Object.keys(data).length === 0) return null

        return (
            <View className="border-b border-gray-800">
                <TouchableOpacity
                    onPress={() => toggleSection(filterKey)}
                    className="flex-row items-center justify-between p-4"
                    activeOpacity={0.7}
                >
                    <Text className="font-medium text-white text-base">{title}</Text>
                    {expandedSections[filterKey] ? (
                        <ChevronUp size={20} color="#ffffff" />
                    ) : (
                        <ChevronDown size={20} color="#ffffff" />
                    )}
                </TouchableOpacity>
                {expandedSections[filterKey] && (
                    <ScrollView className="px-4 max-h-48" nestedScrollEnabled>
                        {Object.entries(data).map(([value, count]) => (
                            <TouchableOpacity
                                key={value}
                                onPress={() => handleFilterChange(filterKey, value)}
                                className="flex-row items-center my-2"
                                activeOpacity={0.7}
                            >
                                <View
                                    className={`w-5 h-5 border-2 rounded mr-3 flex items-center justify-center ${(localFilters[filterKey] || []).includes(value)
                                            ? "border-[#FFF100] bg-[#FFF100]"
                                            : "border-gray-400"
                                        }`}
                                >
                                    {(localFilters[filterKey] || []).includes(value) && (
                                        <Text className="text-black text-xs font-bold">✓</Text>
                                    )}
                                </View>
                                <Text className="text-white flex-1 text-base">{value}</Text>
                                <Text className="text-gray-400 text-sm">({count})</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}
            </View>
        )
    }

    const renderColorFilterSection = (title: string, filterKey: string, data: { [key: string]: number }) => {
        if (!data || Object.keys(data).length === 0) return null

        return (
            <View className="border-b border-gray-800">
                <TouchableOpacity
                    onPress={() => toggleSection(filterKey)}
                    className="flex-row items-center justify-between p-4"
                    activeOpacity={0.7}
                >
                    <Text className="font-medium text-white text-base">{title}</Text>
                    {expandedSections[filterKey] ? (
                        <ChevronUp size={20} color="#ffffff" />
                    ) : (
                        <ChevronDown size={20} color="#ffffff" />
                    )}
                </TouchableOpacity>
                {expandedSections[filterKey] && (
                    <ScrollView className="px-4 max-h-48" nestedScrollEnabled>
                        {Object.entries(data).map(([value, count]) => (
                            <TouchableOpacity
                                key={value}
                                onPress={() => handleFilterChange(filterKey, value)}
                                className="flex-row items-center my-2"
                                activeOpacity={0.7}
                            >
                                <View
                                    className={`w-5 h-5 border-2 rounded mr-3 flex items-center justify-center ${(localFilters[filterKey] || []).includes(value)
                                            ? "border-[#FFF100] bg-[#FFF100]"
                                            : "border-gray-400"
                                        }`}
                                >
                                    {(localFilters[filterKey] || []).includes(value) && (
                                        <Text className="text-black text-xs font-bold">✓</Text>
                                    )}
                                </View>
                                <View className="flex-1 flex-row items-center gap-2">
                                    <View
                                        className="h-5 w-5 rounded-full"
                                        style={{
                                            backgroundColor: `#${value.split("#")[1] || "000000"}`,
                                        }}
                                    />
                                    <Text className="text-white text-base">{value.split("#")[0]}</Text>
                                </View>
                                <Text className="text-gray-400 text-sm">({count})</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}
            </View>
        )
    }

    return (
        <Modal visible={visible} transparent={true} animationType="slide" onRequestClose={onClose}>
            <View className="flex-1 bg-black/50">
                <SafeAreaView className="flex-1">
                    <View className="flex-1 bg-[#1e1e1e] mt-12">
                        {/* Header */}
                        <View className="flex-row items-center justify-between p-4 border-b border-gray-800">
                            <Text className="text-white text-lg font-semibold">Filters</Text>
                            <TouchableOpacity onPress={onClose}>
                                <X size={24} color="#ffffff" />
                            </TouchableOpacity>
                        </View>

                        {/* Clear All */}
                        <View className="p-4 border-b border-gray-800">
                            <TouchableOpacity onPress={clearAllFilters}>
                                <Text className="text-[#FFF100] text-sm font-medium">Clear All</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Filter Sections */}
                        <ScrollView className="flex-1">
                            {renderFilterSection("Brand", "brand", filters.brand || {})}
                            {renderFilterSection("Category", "category", filters.category || {})}
                            {renderFilterSection("Sub Category", "subCategory", filters.subCategory || {})}
                            {renderColorFilterSection("Color", "color", filters.color || {})}
                            {renderFilterSection("Material", "material", filters.material || {})}
                            {renderFilterSection("Occasion", "occasion", filters.occasion || {})}
                            {renderFilterSection("Style", "style", filters.style || {})}
                        </ScrollView>

                        {/* Apply Button */}
                        <View className="p-4 border-t border-gray-800">
                            <TouchableOpacity
                                onPress={handleApplyFilters}
                                className="w-full bg-[#FFF100] py-3 rounded-lg"
                                activeOpacity={0.8}
                            >
                                <Text className="text-black text-center font-semibold text-base">Apply Filters</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </SafeAreaView>
            </View>
        </Modal>
    )
}
