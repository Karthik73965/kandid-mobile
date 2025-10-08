
import { useState, useEffect, useRef } from "react"
import { View, Text, TextInput, TouchableOpacity } from "react-native"
import { useRouter } from "expo-router"
import { Button } from "../ui/Button"
import { useAppDispatch, useAppSelector } from "../../hooks/hooks"
import { verifyOTP, sendOTP, clearError, decrementTimer, resetOtpState } from "../../store/slices/authSlice"

export function OTPVerification() {
  const [otp, setOtp] = useState(["", "", "", ""])
  const inputRefs = useRef<(TextInput | null)[]>([])
  const dispatch = useAppDispatch()
  const router = useRouter()
  const { phone, otpId, isLoading, error, resendTimer } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (!phone || !otpId) {
      router.push("/home")
      return
    }
  }, [phone, otpId, router])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (resendTimer > 0) {
      interval = setInterval(() => {
        dispatch(decrementTimer())
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer, dispatch])

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyPress = (index: number, key: string) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handleSubmit = async () => {
    const otpCode = otp.join("")
    if (otpCode.length !== 4 || !otpId) return

    dispatch(clearError())

    try {
      await dispatch(verifyOTP({ id: otpId, code: otpCode })).unwrap()
      router.push("/profile")
    } catch (error) {
      console.error("Failed to verify OTP:", error)
    }
  }

  const handleResend = async () => {
    if (!phone || resendTimer > 0) return

    try {
      await dispatch(sendOTP(phone)).unwrap()
    } catch (error) {
      console.error("Failed to resend OTP:", error)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleNotYours = () => {
    dispatch(resetOtpState())
    router.push("/auth/login")
  }

  if (!phone || !otpId) {
    return null
  }

  return (
    <View className="flex-1 justify-center items-center p-4">
      <View className="bg-[#282828] rounded-2xl p-8 w-full max-w-md border border-gray-500">
        <View className="items-center mb-8">
          <Text className="text-2xl font-bold text-white mb-4">Enter the OTP received</Text>
          <View className="items-center">
            <Text className="text-gray-300">
              Sending to <Text className="text-[#FFF100]">+91 {phone}</Text>,{" "}
            </Text>
            <TouchableOpacity onPress={handleNotYours}>
              <Text className="text-gray-300 underline">Not Yours?</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="space-y-6">
          <View className="flex-row justify-center space-x-2">
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el
                }}
                keyboardType="numeric"
                maxLength={1}
                value={digit}
                onChangeText={(value) => handleOtpChange(index, value)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
                className={`w-12 h-12 text-center text-xl font-bold rounded-lg border-2 text-white ${
                  digit ? "border-yellow-400 bg-[#FFF10014] text-black" : "border-gray-600 bg-[#484848]"
                }`}
                style={{ fontSize: 20 }}
              />
            ))}
          </View>

          <View className="items-center">
            <Text className="text-gray-400 text-sm mb-2">
              Not received?{" "}
              <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0}>
                <Text className={`${resendTimer > 0 ? "text-gray-500" : "text-[#FFF100]"}`}>Resend</Text>
              </TouchableOpacity>
            </Text>
            {resendTimer > 0 && <Text className="text-gray-500 text-sm">resend code in {formatTime(resendTimer)}</Text>}
          </View>

          {error && <Text className="text-red-400 text-sm text-center">{error}</Text>}

          <Button onPress={handleSubmit} disabled={isLoading || otp.join("").length !== 4} loading={isLoading}>
            {isLoading ? "Verifying..." : "Submit"}
          </Button>
        </View>
      </View>
    </View>
  )
}
