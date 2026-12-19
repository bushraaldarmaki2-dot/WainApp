import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, { errorMessage } from "../services/api";

// the saved login, so a page refresh does not log the user out
const loadUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch (error) {
    return {};
  }
};

// LOGIN (udata = { email, password, isAdmin, isHost })
export const login = createAsyncThunk(
  "user/login",
  async ({ isAdmin, isHost, ...udata }, { rejectWithValue }) => {
    try {
      const response = await api.post("/login", udata);

      if (response.data.user && response.data.token) {
        // the Admin Login and Host Login screens only accept their own accounts
        const role = response.data.user.role;
        if (isAdmin && role !== "admin") return rejectWithValue("This account is not an admin");
        if (isHost && role !== "host") return rejectWithValue("This account is not a host");

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        return response.data;
      } else {
        return rejectWithValue(response.data.message || "Invalid Credentials");
      }
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Invalid Credentials"));
    }
  }
);

// REGISTER
export const register = createAsyncThunk(
  "user/register",
  async (udata, { rejectWithValue }) => {
    try {
      // confirmPassword is only for the form
      const { confirmPassword, ...body } = udata;
      const response = await api.post("/register", body);

      if (response.data.message === "User Registered") {
        return response.data;
      } else {
        return rejectWithValue(response.data.message || "Error in Registration");
      }
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Error in Registration"));
    }
  }
);

// RESET PASSWORD
export const resetPassword = createAsyncThunk(
  "user/resetPassword",
  async (udata, { rejectWithValue }) => {
    try {
      const { confirmPassword, ...body } = udata;
      const response = await api.put("/reset-password", body);
      return response.data;
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Unable to reset the password"));
    }
  }
);

// LOGOUT: clear the saved login, then clear the Redux state
export const logoutUser = () => (dispatch) => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  dispatch(logout());
};

const initialState = {
  user: loadUser(),
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

export const UserSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    // clears the flags only, it does not log the user out
    resetStatus: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
    logout: (state) => {
      state.user = {};
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },

  extraReducers: (builder) => {
    builder
      // LOGIN
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.message = action.payload.message;
        state.isSuccess = true;
        state.isError = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // REGISTER
      .addCase(register.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(register.fulfilled, (state, action) => {
        state.isLoading = false;
        state.message = action.payload.message;
        state.isSuccess = true;
        state.isError = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload || "Error in Registration";
        state.isSuccess = false;
      })

      // RESET PASSWORD
      .addCase(resetPassword.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(resetPassword.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = action.payload.message;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.payload;
      });
  },
});

export const { resetStatus, logout } = UserSlice.actions;

export default UserSlice.reducer;
