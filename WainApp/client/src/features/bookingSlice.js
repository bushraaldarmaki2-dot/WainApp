import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api, { errorMessage } from "../services/api";

// my bookings (saved in the database, inside my user)
export const fetchBookings = createAsyncThunk("booking/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/bookings/mine");
    return response.data.bookings;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Unable to load the bookings"));
  }
});

// confirm a booking, the server calculates the total
export const createBooking = createAsyncThunk("booking/create", async (data, { rejectWithValue }) => {
  try {
    const response = await api.post("/bookings", data);
    return response.data.booking;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Unable to confirm the booking"));
  }
});

export const cancelBooking = createAsyncThunk("booking/cancel", async (id, { rejectWithValue }) => {
  try {
    await api.patch("/bookings/" + id + "/cancel");
    return id;
  } catch (error) {
    return rejectWithValue(errorMessage(error, "Unable to cancel the booking"));
  }
});

const initialState = { bookings: [], lastId: null, loaded: false, message: "" };

export const BookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    // the booking shown on the Confirmation page
    setLastId: (state, action) => {
      state.lastId = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // log out clears the bookings of the previous user
      .addCase("user/logout", () => initialState)
      .addCase(fetchBookings.fulfilled, (state, action) => {
        state.bookings = action.payload;
        state.loaded = true;
      })
      .addCase(fetchBookings.rejected, (state, action) => {
        state.loaded = true;
        state.message = action.payload;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.bookings.unshift(action.payload);
        state.lastId = action.payload.id;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const b = state.bookings.find((x) => x.id === action.payload);
        if (b) b.status = "cancelled";
      });
  },
});

export const { setLastId } = BookingSlice.actions;
export default BookingSlice.reducer;
