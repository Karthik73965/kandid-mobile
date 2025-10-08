import type React from "react"
import { forwardRef } from "react"
import { TouchableOpacity, Text, ActivityIndicator, type TouchableOpacityProps } from "react-native"

interface ButtonProps extends TouchableOpacityProps {
  variant?: "primary" | "secondary"
  size?: "sm" | "md" | "lg"
  children: React.ReactNode
  loading?: boolean
}

const Button = forwardRef<typeof TouchableOpacity, ButtonProps>(
  ({ variant = "primary", size = "md", children, disabled, loading, style, ...props }, ref) => {
    const getButtonClasses = () => {
      let classes = "rounded-lg flex-row justify-center items-center "

      // Variant classes
      if (variant === "primary") {
        classes += "bg-[#FFF100] "
      } else {
        classes += "bg-gray-600 "
      }

      // Size classes
      if (size === "sm") {
        classes += "px-3 py-1.5 "
      } else if (size === "lg") {
        classes += "px-6 py-3 "
      } else {
        classes += "px-4 py-2 "
      }

      // Disabled classes
      if (disabled || loading) {
        classes += "opacity-50 "
      }

      return classes
    }

    const getTextClasses = () => {
      let classes = "font-medium "

      // Variant text color
      if (variant === "primary") {
        classes += "text-black "
      } else {
        classes += "text-white "
      }

      // Size text classes
      if (size === "sm") {
        classes += "text-sm "
      } else if (size === "lg") {
        classes += "text-lg "
      } else {
        classes += "text-base "
      }

      return classes
    }

    return (
      <TouchableOpacity
        ref={ref}
        className={getButtonClasses()}
        disabled={disabled || loading}
        style={style}
        {...props}
      >
        {loading && (
          <ActivityIndicator
            size="small"
            color={variant === "primary" ? "#000000" : "#FFFFFF"}
            style={{ marginRight: 8 }}
          />
        )}
        <Text className={getTextClasses()}>{children}</Text>
      </TouchableOpacity>
    )
  },
)

Button.displayName = "Button"
export { Button }
