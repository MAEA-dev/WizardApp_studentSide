import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Alert, Text, View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Network from "expo-network";
import { onAuthStateChanged, signOut } from "firebase/auth";

import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Asset } from "expo-asset";

import { LoaderProvider } from "../context/LoaderContext";
import { IMAGE_ASSETS } from "../constants/preloadAssets";
import { AMBIENCE, MUSIC, SFX } from "../constants/audioManifest";
import { auth } from "../services/firebaseConfig";
import {
  initAudio,
  playAmbience,
  playMusic,
  stopAmbience,
  stopAll,
  stopMusic,
} from "../services/audioService";
import AppErrorBoundary from "../components/AppErrorBoundary";

import {
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from "@expo-google-fonts/fredoka";

import {
  Nunito_400Regular,
  Nunito_700Bold,
} from "@expo-google-fonts/nunito";

import {
  PressStart2P_400Regular,
} from "@expo-google-fonts/press-start-2p";

SplashScreen.preventAutoHideAsync();

const preloadAppAssets = async () => {
  const assets = [
    ...IMAGE_ASSETS,
    ...Object.values(MUSIC),
    ...Object.values(AMBIENCE),
    ...Object.values(SFX),
  ];
  await Promise.all(
    assets.map((asset) => Asset.fromModule(asset).downloadAsync())
  );
};

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const routeGroup = segments[0];
  const connectivityLogoutInProgress = useRef(false);
  const [assetsLoaded, setAssetsLoaded] = useState(false);

  const [fontsLoaded, fontError] = useFonts({
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Nunito_400Regular,
    Nunito_700Bold,
    PressStart2P_400Regular,
  });

  useEffect(() => {
    const prepareApp = async () => {
      try {
        await preloadAppAssets();
      } catch (error) {
        console.error("App asset preloading error:", error);
      }

      try {
        await initAudio();
      } catch (error) {
        console.error("Audio initialization error:", error);
      } finally {
        setAssetsLoaded(true);
      }
    };

    prepareApp();
  }, []);

  useEffect(() => () => stopAll(), []);

  useEffect(() => {
    if (!assetsLoaded) return;

    if (routeGroup === "(tabs)") {
      playMusic("bgm_home");
    } else if (routeGroup === "subjects") {
      playMusic("bgm_lessons");
    } else if (routeGroup === "dungeon-battle") {
      playMusic("bgm_dungeon_select");
    } else if (routeGroup === "(auth)") {
      playMusic("bgm_title");
    } else if (routeGroup === "pvp") {
      return;
    } else {
      stopMusic();
    }
  }, [assetsLoaded, routeGroup]);

  useEffect(() => {
    if (!assetsLoaded) return;

    if (routeGroup === "dungeon-battle" || routeGroup === "pvp") {
      stopAmbience();
      return;
    }

    playAmbience("amb_forest");
  }, [assetsLoaded, routeGroup]);

  const isAppReady = assetsLoaded && (fontsLoaded || fontError);

  useEffect(() => {
    if (!isAppReady) return undefined;

    let currentUser = null;
    let isOffline = false;
    let disposed = false;

    const signOutIfOffline = async () => {
      if (!currentUser || !isOffline || connectivityLogoutInProgress.current) {
        return;
      }

      connectivityLogoutInProgress.current = true;
      try {
        await signOut(auth);
      } catch (error) {
        console.warn("Could not sign out after connection loss:", error);
      }

      if (!disposed) {
        router.replace("/(auth)/loginScreen");
        Alert.alert(
          "Connection lost",
          "You have been returned to Login. Reconnect to the internet and sign in again."
        );
      }
    };

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      currentUser = user;
      if (!user) connectivityLogoutInProgress.current = false;
      signOutIfOffline();
    });

    const networkSubscription = Network.addNetworkStateListener((state) => {
      isOffline =
        state.isConnected === false || state.isInternetReachable === false;
      if (!isOffline) connectivityLogoutInProgress.current = false;
      signOutIfOffline();
    });

    return () => {
      disposed = true;
      unsubscribeAuth();
      networkSubscription.remove();
    };
  }, [isAppReady, router]);

  const handleRootLayout = useCallback(async () => {
    if (!isAppReady) return;

    try {
      await SplashScreen.hideAsync();
    } catch (error) {
      console.log("Hide splash error:", error);
    }
  }, [isAppReady]);

  if (!isAppReady) {
    return (
      <View style={styles.startup}>
        <ActivityIndicator size="large" color="#FFD86B" />
        <Text style={styles.startupText}>Loading Wizard...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }} onLayout={handleRootLayout}>
      <AppErrorBoundary>
        <LoaderProvider>
          <SafeAreaProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: "slide_from_bottom",
              }}
            />
          </SafeAreaProvider>
        </LoaderProvider>
      </AppErrorBoundary>
    </View>
  );
}

const styles = {
  startup: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#130B2B",
  },
  startupText: {
    color: "#FFD86B",
    marginTop: 14,
    fontSize: 16,
  },
};
