import { Stack } from 'expo-router';

import { SessionProvider, useSession } from '../context/ctx';
//import { SplashScreenController } from '../splash';

export default function Root() {
  // Set up the auth context and render your layout inside of it.
  return (
    <SessionProvider>
  {/*    <SplashScreenController />*/}
      <RootNavigator />
    </SessionProvider>
  );
}

// Create a new component that can access the SessionProvider context later.
function RootNavigator() {
    const { user } = useSession();
    console.log("user", user);
    return (
      <Stack
        screenOptions={{ headerShown: true }}
      >
        <Stack.Protected guard={!!user}>
          <Stack.Screen name="(app)"  options={{ headerShown: false, }} />
          <Stack.Screen name="shop" options={{headerTitle: "Personalizza il tuo avatar", headerTitleAlign:"center", headerBackButtonDisplayMode: "minimal"}} />
          <Stack.Screen name="quest" options={{headerTitle: "Questionario", headerTitleAlign:"center", headerBackButtonDisplayMode: "minimal"}} />
          <Stack.Screen name="activityScreens/activity" options={{headerTitle: "Attività", headerTitleAlign:"center", headerBackButtonDisplayMode: "minimal"}} />
          <Stack.Screen name="activityScreens/results" options={{headerTitle: "Risultati", headerTitleAlign:"center", headerBackButtonDisplayMode: "minimal"}} />
        </Stack.Protected>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    );
  }
