import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import {
  IdleScreen,
  BlockerScreen,
  MotivationScreen,
  DurationScreen,
  ActiveScreen,
  KillScreen,
  BlockScreen,
  LockInTransition,
} from '../screens';
import { fadeTransition, slideRightTransition } from '../components/ui/ScreenTransition';

const Stack = createStackNavigator();

export default function FlowStack() {
  return (
    <Stack.Navigator
      initialRouteName="Idle"
      screenOptions={fadeTransition}
    >
      <Stack.Screen name="Idle" component={IdleScreen} />
      <Stack.Screen name="Blocker" component={BlockerScreen} />
      <Stack.Screen name="Motivation" component={MotivationScreen} />
      <Stack.Screen name="Duration" component={DurationScreen} options={slideRightTransition} />
      <Stack.Screen name="LockInTransition" component={LockInTransition} />
      <Stack.Screen name="Active" component={ActiveScreen} />
      <Stack.Screen name="Kill" component={KillScreen} />
      <Stack.Screen name="BlockScreen" component={BlockScreen} />
    </Stack.Navigator>
  );
}
