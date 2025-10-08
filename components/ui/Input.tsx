import { forwardRef } from "react"
import { TextInput, View, Text, type TextInputProps } from "react-native"

interface InputProps extends TextInputProps {
  error?: boolean
  label?: string
  errorMessage?: string
}

const Input = forwardRef<TextInput, InputProps>(({ error, label, errorMessage, style, ...props }, ref) => {
  return (
    <View className="w-full">
      {label && <Text className="text-white text-sm mb-2 font-medium">{label}</Text>}
      <TextInput
        ref={ref}
        className={`w-full px-4 py-3 bg-[#484848] border rounded-lg text-white ${
          error ? "border-red-500" : "border-gray-600"
        }`}
        placeholderTextColor="#9CA3AF"
        style={[{ fontSize: 16 }, style]}
        {...props}
      />
      {error && errorMessage && <Text className="text-red-500 text-sm mt-1">{errorMessage}</Text>}
    </View>
  )
})

Input.displayName = "Input"
export { Input }
