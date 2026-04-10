import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSelector } from "react-redux";

import LoginScreen        from "../screens/auth/LoginScreen";
import SignupScreen       from "../screens/auth/SignupScreen";
import HomeScreen         from "../screens/main/HomeScreen";
import AddTransactionScreen    from "../screens/main/AddTransactionScreen";
import TransactionsScreen      from "../screens/main/TransactionsScreen";
import TransactionDetailScreen from "../screens/main/TransactionDetailScreen";
import ProfileScreen      from "../screens/main/ProfileScreen";
import ReportsScreen      from "../screens/reports/ReportsScreen";
import LoansScreen        from "../screens/loans/LoansScreen";
import BudgetsScreen      from "../screens/budgets/BudgetsScreen";

import { COLORS, FONTS } from "../constants/colors";

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TAB_ICONS = {
  Home:     ["home",             "home-outline"],
  Reports:  ["bar-chart",        "bar-chart-outline"],
  Budgets:  ["wallet",           "wallet-outline"],
  Loans:    ["people",           "people-outline"],
  Profile:  ["person-circle",    "person-circle-outline"],
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const [active, inactive] = TAB_ICONS[route.name];
          return <Ionicons name={focused ? active : inactive} size={size} color={color} />;
        },
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray400,
        tabBarStyle: { borderTopWidth: 0.5, borderTopColor: COLORS.border, height: 60, paddingBottom: 8 },
        tabBarLabelStyle: { fontSize: 11, ...FONTS.medium },
        headerStyle: { backgroundColor: COLORS.background },
        headerTitleStyle: { ...FONTS.medium, fontSize: 17 },
        headerShadowVisible: false,
      })}
    >
      <Tab.Screen name="Home"    component={HomeScreen}    options={{ title: "হোম",      tabBarLabel: "হোম" }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: "রিপোর্ট",  tabBarLabel: "রিপোর্ট" }} />
      <Tab.Screen name="Budgets" component={BudgetsScreen} options={{ title: "বাজেট",    tabBarLabel: "বাজেট" }} />
      <Tab.Screen name="Loans"   component={LoansScreen}   options={{ title: "ঋণ",       tabBarLabel: "ঋণ" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "প্রোফাইল", tabBarLabel: "প্রোফাইল" }} />
    </Tab.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login"  component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

function AppStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTitleStyle: { ...FONTS.medium },
        headerShadowVisible: false,
        headerBackTitle: "ফিরুন",
      }}
    >
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={{ title: "লেনদেন যোগ করুন", presentation: "modal" }}
      />
      <Stack.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ title: "সব লেনদেন" }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{ title: "লেনদেনের বিবরণ" }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { user, initialized } = useSelector((s) => s.auth);

  if (!initialized) return null; // splash screen দেখাবে

  return (
    <NavigationContainer>
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
