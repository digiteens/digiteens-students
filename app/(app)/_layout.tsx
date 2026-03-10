import { MaterialIcons } from '@expo/vector-icons';
import { NativeTabs, Icon, Label, VectorIcon } from 'expo-router/unstable-native-tabs';
import { Platform } from 'react-native';

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Label>Home</Label>
        {Platform.select({
          ios: <Icon sf="house.fill" />,
          android: <Icon src={<VectorIcon family={MaterialIcons} name="home" />} />,
        })}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="class">
        <Label>Classe</Label>
        {Platform.select({
          ios: <Icon sf="person.3.fill" />,
          android: <Icon src={<VectorIcon family={MaterialIcons} name="group" />} />,
        })}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Label>Profilo</Label>
        {Platform.select({
          ios: <Icon sf="person.circle.fill" />,
          android: <Icon src={<VectorIcon family={MaterialIcons} name="account-circle" />} />,
        })}
      </NativeTabs.Trigger>
    </NativeTabs>

  );
}
