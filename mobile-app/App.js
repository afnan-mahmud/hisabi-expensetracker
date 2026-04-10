import React, { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import { store } from "./src/store";
import AppNavigator from "./src/navigation/AppNavigator";
import { loadUser } from "./src/store/slices/authSlice";
import Toast from "react-native-toast-message";
import { SafeAreaProvider } from "react-native-safe-area-context";

function Root() {
  const dispatch = useDispatch();
  useEffect(() => { dispatch(loadUser()); }, []);
  return (
    <>
      <AppNavigator />
      <Toast />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <Root />
      </Provider>
    </SafeAreaProvider>
  );
}
