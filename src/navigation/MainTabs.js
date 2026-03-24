import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActiveScreen, AnalyticsScreen } from '../screens';
import { colors } from '../theme';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { display: 'none', position: 'absolute', backgroundColor: colors.black, borderTopColor: colors.darkBorder } }}>
      <Tab.Screen name="Active" component={ActiveScreen} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
    </Tab.Navigator>
  );
}
