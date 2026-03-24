import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import FlowStack from './FlowStack';
import MainTabs from './MainTabs';
import { SessionsScreen, ScheduleScreen, MotivationScreen, CustomQuoteScreen } from '../screens';
import { fadeTransition } from '../components/ui/ScreenTransition';

const Root = createStackNavigator();

export default function RootNavigator() {
  return (
    <Root.Navigator screenOptions={fadeTransition}>
      <Root.Screen name="Flow" component={FlowStack} />
      <Root.Screen name="MainTabs" component={MainTabs} />
      <Root.Screen name="Sessions" component={SessionsScreen} />
      <Root.Screen name="Schedule" component={ScheduleScreen} />
      <Root.Screen name="Motivation" component={MotivationScreen} />
      <Root.Screen name="CustomQuotes" component={CustomQuoteScreen} />
    </Root.Navigator>
  );
}
