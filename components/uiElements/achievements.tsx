import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, View, Text, StyleSheet, Platform } from "react-native";
import { Colors } from '@/constants/Colors';
import BadgeCard from '@/components/BadgeCard';
import { getBadges } from "@/firebase/firebaseConfig";
import { useSession } from "@/context/ctx";

export default function BadgeScreen() {
  const { mode, user } = useSession();
  const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;
  const [loading, setLoading] = useState(true);
  const [badges, setBadges] = useState([]);

  useEffect(() => {
    const getMyBadges = async () => {
      setLoading(true);
      try {
        const badges = await getBadges();
        setBadges(badges);
      }
      catch (error) {
        console.error("Error fetching badges:", error);
      }
      finally {
        setLoading(false);
      }
    }
    getMyBadges();
  }, [user]);


  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: myColors.background }}>
        <ActivityIndicator size="large" color={myColors.onPrimary} />
      </View>
    )
  }

  return (
    <ScrollView contentContainerStyle={{ ...styles.badgePageContent }} >

      {badges.map(b => <BadgeCard title={user.tailored === 'fantasy' ? b.fantasy.titolo : b.scifi.titolo} description={user.tailored === 'fantasy' ? b.fantasy.descrizione : b.scifi.descrizione} requisito={b.requisito} icon={b.icon} iconBW={b.iconBW} key={b.id} obtained={user.badgeottenuti && user.badgeottenuti.includes(b.id)} segreto={b.segreto} myColors={myColors} mode={mode} />)}
      {/*<MessagesPage />*/}
    </ScrollView>
  );
}

const styles = StyleSheet.create({

  badgePageContent: {
    alignItems: "center",
    paddingHorizontal: 8,
    paddingBottom: 80,

  }
});