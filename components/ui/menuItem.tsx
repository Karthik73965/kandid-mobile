import { View, Text, TouchableOpacity } from "react-native"
import { ChevronRight } from "lucide-react-native"

interface MenuItemProps {
  id: string
  label: string
  Icon: React.ComponentType<{ size?: number; color?: string }>
  href: string
  isHighlighted?: boolean
  onClick: (href: string) => void
}

export default function MenuItem({
  id,
  label,
  Icon,
  href,
  isHighlighted,
  onClick,
}: MenuItemProps) {
  return (
    <TouchableOpacity
      onPress={() => onClick(href)}
      className={`flex-row items-center justify-between p-4 rounded-lg ${
        isHighlighted ? "bg-yellow-500/10" : ""
      }`}
    >
      <View className="flex-row items-center space-x-3">
        <Icon size={20} color={isHighlighted ? "#FACC15" : "#FFFFFF"} />
        <Text
          className={`text-base ${
            isHighlighted ? "text-yellow-500" : "text-white"
          }`}
        >
          {label}
        </Text>
      </View>
      <ChevronRight size={18} color="#666666" />
    </TouchableOpacity>
  )
}
