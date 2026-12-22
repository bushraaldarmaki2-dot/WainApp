import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../services/api";

// average stars and number of ratings of every experience
export const fetchRatings = createAsyncThunk("ratings/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get("/feedback/summary");
    return response.data.summary;
  } catch (error) {
    return rejectWithValue("Unable to load ratings");
  }
});

export const RatingSlice = createSlice({
  name: "ratings",
  initialState: { byExperience: {} },
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchRatings.fulfilled, (state, action) => {
      const map = {};
      action.payload.forEach((r) => {
        map[r.experienceId] = { average: r.average, count: r.count };
      });
      state.byExperience = map;
    });
  },
});

export default RatingSlice.reducer;
