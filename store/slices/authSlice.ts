import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import Toast from "react-native-toast-message";
import { API_CONFIG } from "../../constants/config";

interface User {
  id: string;
  email?: string;
  name?: string;
  phone?: string;
  profilePicture?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  phone: string | null;
  otpId: string | null;
  resendTimer: number;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isLoading: false,
  error: null,
  isAuthenticated: false,
  phone: null,
  otpId: null,
  resendTimer: 0,
};

// Async thunks
export const sendOTP = createAsyncThunk(
  "auth/sendOTP",
  async (phone: string, { rejectWithValue }) => {
    console.log(phone , "loggin");
    
    try {
      const response = await axios.get(
        `${API_CONFIG.BACKEND_URL}/otp/send?phone=${phone}`
      );

      const { otpId, message } = response.data;

      Toast.show({
        type: "success",
        text1: "OTP Sent",
        text2: message || "OTP sent successfully!",
      });

      return { phone, otpId:response.data };
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Failed to send OTP";
      Toast.show({
        type: "error",
        text1: "Failed to Send OTP",
        text2: errorMessage,
      });
      return rejectWithValue(errorMessage);
    }
  }
);

export const verifyOTP = createAsyncThunk(
  "auth/verifyOTP",
  async ({ id, code }: { id: string; code: string }, { rejectWithValue }) => {
    console.log(id , code )
    try {
      const response = await axios.get(
        `${API_CONFIG.BACKEND_URL}/otp/verify?id=${id}&code=${code}`,
        
      );

      console.log("res data in verify otp " , response.data)
      const { jwt, accountExists } = response.data;

      await AsyncStorage.setItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN, jwt);
      await AsyncStorage.setItem(
        API_CONFIG.STORAGE_KEYS.USER_DATA,
        JSON.stringify(accountExists)
      );

      Toast.show({
        type: "success",
        text1: "Verification Successful",
        text2: "Account verified successfully!",
      });

      return { token:jwt, user:accountExists };
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "OTP verification failed";
      Toast.show({
        type: "error",
        text1: "Verification Failed",
        text2: errorMessage,
      });
      return rejectWithValue(errorMessage);
    }
  }
);

export const validateToken = createAsyncThunk(
  "auth/validateToken",
  async (_, { rejectWithValue }) => {
    try {
      const token = await AsyncStorage.getItem(
        API_CONFIG.STORAGE_KEYS.AUTH_TOKEN
      );
      const userData = await AsyncStorage.getItem(
        API_CONFIG.STORAGE_KEYS.USER_DATA
      );

      if (!token || !userData) {
        return rejectWithValue("No token found");
      }

      // Check if token is expired
      const decodedToken: any = jwtDecode(token);
      const currentTime = Date.now() / 1000;

      if (decodedToken.exp < currentTime) {
        await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
        await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
        return rejectWithValue("Token expired");
      }

      return {
        token,
        user: JSON.parse(userData),
      };
    } catch (error: any) {
      return rejectWithValue("Token validation failed");
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logoutUser",
  async (_, { rejectWithValue }) => {
    try {
      await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
      await AsyncStorage.removeItem(API_CONFIG.STORAGE_KEYS.USER_DATA);

      Toast.show({
        type: "success",
        text1: "Logged Out",
        text2: "See you soon!",
      });

      return null;
    } catch (error: any) {
      return rejectWithValue("Logout failed");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    decrementTimer: (state) => {
      if (state.resendTimer > 0) {
        state.resendTimer -= 1;
      }
    },
    resetOtpState: (state) => {
      state.phone = null;
      state.otpId = null;
      state.resendTimer = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Send OTP
      .addCase(sendOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.phone = action.payload.phone;
        state.otpId = action.payload.otpId;
        state.resendTimer = 60;
        state.error = null;
      })
      .addCase(sendOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Verify OTP
      .addCase(verifyOTP.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(verifyOTP.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
        state.error = null;
      })
      .addCase(verifyOTP.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Validate Token
      .addCase(validateToken.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(validateToken.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(validateToken.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
        state.phone = null;
        state.otpId = null;
        state.resendTimer = 0;
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, setLoading, decrementTimer, resetOtpState } =
  authSlice.actions;
export default authSlice.reducer;
