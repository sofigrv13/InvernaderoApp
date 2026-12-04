
import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="sensores">
        <NativeTabs.Trigger.Label>Sensores</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="waveform.path" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="diagnostico">
        <NativeTabs.Trigger.Label>Diagnóstico</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="leaf" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="historial">
        <NativeTabs.Trigger.Label>Historial</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.xyaxis.line" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="riego">
        <NativeTabs.Trigger.Label>Riego</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="drop" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
