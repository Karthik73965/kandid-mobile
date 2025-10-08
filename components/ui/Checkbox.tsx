import type React from "react"
import { forwardRef } from "react"
import { TouchableOpacity, View, Text } from "react-native"
import { Check } from "lucide-react-native"

interface CheckboxProps {
  checked?: boolean
  onPress?: () => void
  label?: React.ReactNode
  disabled?: boolean
}

const Checkbox = forwardRef<TouchableOpacity, CheckboxProps>(({ label, checked, onPress, disabled, ...props }, ref) => {
  return (
    <TouchableOpacity
      ref={ref}
      className="flex-row items-start space-x-2"
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      <View className="pt-1">
        <View
          className={`w-5 h-5 border-2 rounded flex justify-center items-center ${
            checked ? "bg-[#FFF100] border-[#FFF100]" : "border-gray-400"
          }`}
        >
          {checked && <Check size={12} color="#000000" />}
        </View>
      </View>
      {label && (
        <View className="flex-1">
          {typeof label === "string" ? <Text className="text-gray-300 text-sm leading-snug">{label}</Text> : label}
        </View>
      )}
    </TouchableOpacity>
  )
})

Checkbox.displayName = "Checkbox"
export { Checkbox }
