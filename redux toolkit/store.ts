import { combineReducers, configureStore, createAction } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import staffReducer from "./staffSlice";
import storeInfoReducer from "./storeInfo";

const rootReducer = combineReducers({
  cart: cartReducer,
  staff: staffReducer,
  storeInfo: storeInfoReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export const restoreBooking = createAction<RootState>("booking/restore");

const store = configureStore({
  reducer: (state: RootState | undefined, action) =>
    rootReducer(restoreBooking.match(action) ? action.payload : state, action),
});

export default store;
