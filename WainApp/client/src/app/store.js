import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice";
import bookingReducer from "../features/bookingSlice";
import ratingReducer from "../features/ratingSlice";

const store = configureStore({
  reducer: { user: userReducer, booking: bookingReducer, ratings: ratingReducer },
});

export default store;
