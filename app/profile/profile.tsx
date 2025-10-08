"use client";

import { useState, useEffect } from "react";
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Camera, Loader2 } from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import Toast from "react-native-toast-message";
import { jwtDecode } from "jwt-decode";

import { Button } from "../../components/ui/Button";
import Background from "../../components/ui/Background";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { logoutUser } from "../../store/slices/authSlice";
import { API_CONFIG } from "../../constants/config";

interface UserProfile {
  name: string;
  email: string;
  gender: "MALE" | "FEMALE" | "OTHERS" | "";
  mobileNumber: string;
  profilePicture: string;
  dateOfBirth?: string;
}

interface JwtPayload {
  sub: string;
  email?: string;
  exp?: number;
  iat?: number;
}

export default function ProfileScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, isAuthenticated, token, isLoading } = useAppSelector(
    (state) => state.auth
  );

  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    email: "",
    gender: "",
    mobileNumber: "",
    profilePicture: "",
  });

  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [tempValue, setTempValue] = useState("");
  const [loading, setLoading] = useState(true); // Fixed variable name consistency
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    console.log("Profile Screen - Auth State:", {
      isLoading,
      isAuthenticated,
      hasToken: !!token,
      tokenLength: token?.length || 0,
    });

    if (!isLoading && !isAuthenticated) {
      console.log("Redirecting to login - not authenticated");
      router.replace("/auth/login");
      return;
    }

    if (!isLoading && isAuthenticated && token) {
      try {
        const decoded = jwtDecode<JwtPayload>(token);
        console.log("JWT decoded successfully:", {
          sub: decoded.sub,
          email: decoded.email,
          exp: decoded.exp,
          iat: decoded.iat,
          isExpired: decoded.exp ? Date.now() >= decoded.exp * 1000 : false,
        });

        // Check if token is expired
        if (decoded.exp && Date.now() >= decoded.exp * 1000) {
          console.error("JWT token is expired");
          Toast.show({
            type: "error",
            text1: "Session expired",
            text2: "Please login again",
          });
          handleLogout();
          return;
        }

        setProfile((prev) => ({
          ...prev,
          mobileNumber: decoded.sub || prev.mobileNumber,
          email: decoded.email || prev.email,
        }));

        getCustomerProfile(token);
      } catch (err) {
        console.error("JWT decode error:", err);
        Toast.show({
          type: "error",
          text1: "Authentication error",
          text2: "Please login again",
        });
        handleLogout();
      }
    }
  }, [isLoading, isAuthenticated, token, router]);

  if (!isAuthenticated) return null;

  async function getCustomerProfile(token: string) {
    console.log("Fetching customer profile...");
    setLoading(true);

    try {
      const requestUrl = `${API_CONFIG.BACKEND_URL}/profile`;
      console.log("Profile fetch request:", {
        url: requestUrl,
        headers: {
          Authorization: token ? `Bearer ${token}` : "No token",
        },
      });

      const res = await fetch(requestUrl, {
        headers: {
          Authorization: `${token}`, // Added 'Bearer ' prefix
        },
      });

      console.log("Profile fetch response:", {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
        headers: Object.fromEntries(res.headers.entries()),
      });

      // Handle different response types
      let data;
      const contentType = res.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
        console.log("Profile response data:", data);
      } else {
        const textResponse = await res.text();
        console.log("Profile response (non-JSON):", textResponse);
        throw new Error(`Unexpected response format: ${contentType}`);
      }

      if (res.status === 302) {
        console.log("Profile not found, creating new profile...");
        await createNewProfile(token);
      } else if (res.ok) {
        console.log("Profile loaded successfully:", data);
        setProfile((prev) => ({
          ...prev,
          name: data.name || prev.name,
          email: data.email || prev.email,
          profilePicture: data.profilePicture || prev.profilePicture,
          gender: data.gender || prev.gender,
          dateOfBirth: data.dateOfBirth || prev.dateOfBirth,
        }));
      } else {
        // Handle error responses
        console.error("Profile fetch failed:", {
          status: res.status,
          statusText: res.statusText,
          data,
        });

        if (res.status === 401) {
          Toast.show(
            {
            type: "error",
            text1: "Authentication failed",
            text2: "Please login again",
          });
          handleLogout();
        } else if (res.status === 403) {
          Toast.show({
            type: "error",
            text1: "Access denied",
            text2: "You don't have permission to access this resource",
          });
        } else if (res.status === 404) {
          console.log("Profile not found, will create new one");
          await createNewProfile(token);
        } else {
          Toast.show({
            type: "error",
            text1: "Failed to load profile",
            text2: data.message || `Server error: ${res.status}`,
          });
        }
      }
    } catch (error) {
      console.error("Profile fetch error:", {
        //@ts-expect-error - asasd
        message: error.message,
        //@ts-expect-error - asasd
        stack: error.stack,
        //@ts-expect-error - asasd
        name: error.name,
      });

      if (
        //@ts-expect-error - asas
        error.name === "TypeError" &&
        //@ts-expect-error - asasd
        error.message.includes("Network request failed")
      ) {
        Toast.show({
          type: "error",
          text1: "Network error",
          text2: "Please check your internet connection",
        });
        //@ts-expect-error - asasd
      } else if (error.name === "AbortError") {
        Toast.show({
          type: "error",
          text1: "Request timeout",
          text2: "Please try again",
        });
      } else {
        Toast.show({
          type: "error",
          text1: "Failed to load profile",
          //@ts-expect-error - asasd
          text2: error.message || "Please try again later",
        });
      }
    } finally {
      setLoading(false);
    }
  }

  async function createNewProfile(token: string) {
    console.log("Creating new profile...");

    try {
      const res = await fetch(`${API_CONFIG.BACKEND_URL}/profile/save`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Create profile response:", {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
      });

      if (res.ok) {
        Toast.show({
          type: "success",
          text1: "Profile created successfully!",
        });
        // Optionally fetch the newly created profile
        await getCustomerProfile(token);
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error("Create profile failed:", errorData);
        Toast.show({
          type: "error",
          text1: "Failed to create profile",
          text2: errorData.message || "Please try again",
        });
      }
    } catch (error) {
      console.error("Create profile error:", error);
      Toast.show({
        type: "error",
        text1: "Error creating profile",
        text2: "Please check your connection",
      });
    }
  }

  async function handleSave() {
    console.log("Saving profile:", profile);
    setIsSaving(true);

    try {
      const res = await fetch(`${API_CONFIG.BACKEND_URL}/profile/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });

      console.log("Save profile response:", {
        status: res.status,
        statusText: res.statusText,
        ok: res.ok,
      });

      if (res.ok) {
        const responseData = await res.json().catch(() => ({}));
        console.log("Profile saved successfully:", responseData);
        Toast.show({
          type: "success",
          text1: "Profile saved successfully!",
        });
      } else {
        const errorData = await res.json().catch(() => ({}));
        console.error("Save profile failed:", errorData);
        Toast.show({
          type: "error",
          text1: "Failed to save profile",
          text2: errorData.message || "Please try again",
        });
      }
    } catch (err) {
      console.error("Save profile error:", err);
      Toast.show({
        type: "error",
        text1: "Error saving profile",
        text2: "Please check your connection",
      });
    } finally {
      setIsSaving(false);
    }
  }

  const handleInputFocus = (field: string, currentValue: string) => {
    setIsEditing(field);
    setTempValue(currentValue);
  };

  const handleInputBlur = (field: keyof UserProfile) => {
    if (tempValue.trim() !== "") {
      setProfile((prev) => ({ ...prev, [field]: tempValue }));
    }
    setIsEditing(null);
    setTempValue("");
  };

  const handleGenderChange = (gender: UserProfile["gender"]) => {
    setProfile((prev) => ({ ...prev, gender }));
  };

  const handleImageUpload = async () => {
    try {
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert(
          "Permission required",
          "Permission to access camera roll is required!"
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfile((prev) => ({
          ...prev,
          profilePicture: result.assets[0].uri,
        }));
      }
    } catch (error) {
      console.error("Image upload error:", error);
      Toast.show({
        type: "error",
        text1: "Failed to upload image",
        text2: "Please try again",
      });
    }
  };

  const handleLogout = async () => {
    console.log("Logging out...");
    try {
      await dispatch(logoutUser()).unwrap();
      router.replace("/auth/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return (
      <Background>
        <SafeAreaView className="flex-1">
          <View className="flex-1 justify-center items-center">
            <Loader2 className="w-8 h-8 animate-spin text-white mr-2" />
            <Text className="text-white">Loading profile...</Text>
          </View>
        </SafeAreaView>
      </Background>
    );
  }

  return (
    <Background>
      <SafeAreaView className="flex-1">
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <View className="relative">
            <View className="h-48 bg-cover bg-center">
              <Image
                source={require("../../assets/bg.png")}
                className="w-full h-full"
                resizeMode="cover"
              />
              <View className="absolute inset-0 bg-black bg-opacity-40" />
            </View>

            {/* Profile Picture */}
            <View className="absolute inset-x-0 top-16 flex flex-col items-center">
              <View className="relative">
                <View className="w-24 h-24 rounded-full overflow-hidden shadow-lg border-4 border-white">
                  <Image
                    source={{
                      uri:
                        profile.profilePicture ||
                        "https://via.placeholder.com/150",
                    }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                </View>
                <TouchableOpacity
                  onPress={handleImageUpload}
                  className="absolute bottom-0 right-0 bg-[#FFF100] rounded-full p-2 shadow-lg"
                >
                  <Camera className="w-4 h-4 text-black" />
                </TouchableOpacity>
              </View>
              <Text className="text-xl font-semibold mt-4 text-white">
                {profile.name || "User"}
              </Text>
            </View>
          </View>

          <View className="mx-4 pt-16 pb-6">
            <Text className="text-lg font-semibold mb-6 text-white border-b border-gray-700 pb-2">
              Personal Details
            </Text>

            <View className="space-y-6">
              {[
                { label: "Full Name", field: "name", type: "default" },
                { label: "Email", field: "email", type: "email-address" },
                {
                  label: "Mobile Number",
                  field: "mobileNumber",
                  type: "phone-pad",
                },
              ].map(({ label, field, type }) => (
                <View key={field}>
                  <Text className="block text-sm font-medium text-gray-300 mb-2">
                    {label}
                  </Text>
                  <TextInput
                    keyboardType={type as any}
                    value={
                      isEditing === field
                        ? tempValue
                        : (profile as any)[field] || ""
                    }
                    onFocus={() =>
                      handleInputFocus(field, (profile as any)[field] || "")
                    }
                    onBlur={() => handleInputBlur(field as keyof UserProfile)}
                    onChangeText={setTempValue}
                    className="w-full px-4 py-3 border border-gray-600 rounded-lg text-white bg-transparent"
                    placeholder={`Enter your ${label.toLowerCase()}`}
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              ))}

              <View>
                <Text className="block text-sm font-medium text-gray-300 mb-3">
                  Gender
                </Text>
                <View className="flex-row space-x-6">
                  {(["MALE", "FEMALE", "OTHERS"] as const).map((gender) => (
                    <TouchableOpacity
                      key={gender}
                      onPress={() => handleGenderChange(gender)}
                      className="flex-row items-center"
                    >
                      <View
                        className={`w-5 h-5 rounded-full border-2 mr-2 flex items-center justify-center ${
                          profile.gender.toLowerCase() ===
                          gender.toLocaleLowerCase()
                            ? "border-yellow-400 bg-[#FFF100]"
                            : "border-gray-400"
                        }`}
                      >
                        {profile.gender === gender && (
                          <View className="w-2 h-2 rounded-full bg-black" />
                        )}
                      </View>
                      <Text className="text-white">{gender}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>

            <Text className="text-sm text-gray-400 mt-6 mb-6">
              Click on the fields to edit your details.
            </Text>

            <TouchableOpacity
              onPress={handleSave}
              disabled={isSaving}
              className={`w-full bg-[#FFF100] py-4 rounded-lg flex-row items-center justify-center ${
                isSaving ? "opacity-60" : ""
              }`}
            >
              {isSaving && (
                <Loader2 className="w-5 h-5 animate-spin text-black mr-2" />
              )}
              <Text className="text-black font-semibold text-lg">
                {isSaving ? "Saving..." : "Save"}
              </Text>
            </TouchableOpacity>

            {/* Logout button */}
            <View className="mt-4">
              <Button onPress={handleLogout} variant="secondary" size="lg">
                Logout
              </Button>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Background>
  );
}
