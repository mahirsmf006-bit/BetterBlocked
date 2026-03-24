import 'react-native-gesture-handler';
import React, { useCallback, useRef } from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import {
  SpaceMono_400Regular,
  SpaceMono_700Bold,
} from '@expo-google-fonts/space-mono';
import * as SplashScreen from 'expo-splash-screen';
import { RootNavigator } from './src/navigation';
import { FlowProvider, useFlow } from './src/context/FlowContext';
import FocusBeam from './src/components/FocusBeam';

SplashScreen.preventAutoHideAsync();

const STAGE_MAP = {
  Idle: 0,
  Blocker: 1,
  Duration: 2,
  Active: 3,
};

function getActiveRouteName(state) {
  if (!state) return null;
  const route = state.routes[state.index];
  if (route.state) return getActiveRouteName(route.state);
  return route.name;
}

function AppInner() {
  const { currentStage, setStage } = useFlow();
  const stageRef = useRef(currentStage);

  const handleStateChange = useCallback((state) => {
    const name = getActiveRouteName(state);
    if (name && name in STAGE_MAP) {
      stageRef.current = STAGE_MAP[name];
      setStage(STAGE_MAP[name]);
    }
  }, [setStage]);

  return (
    <View style={{ flex: 1 }}>
      <FocusBeam stage={currentStage} />
      <NavigationContainer onStateChange={handleStateChange}>
        <RootNavigator />
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    BebasNeue_400Regular,
    SpaceMono_400Regular,
    SpaceMono_700Bold,
  });

  const onLayoutRootView = useCallback(async () => {
    if (fontsLoaded) {
      await SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <FlowProvider>
          <AppInner />
        </FlowProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
