import React, { useEffect, useState } from 'react';
import {Text, Image, StyleSheet, Animated } from 'react-native';
import { useSession } from '@/context/ctx';

export default function BadgeObtainedMessage(props) {
  const [visible, setVisible] = useState(true);
  const fadeAnim = React.useRef(new Animated.Value(1)).current;
  const { mode } = useSession();
  const myColors = mode === false ? require('@/constants/Colors').Colors.light.colors : require('@/constants/Colors').Colors.dark.colors;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
        if (props.setBadgeNotificationActive) props.setBadgeNotificationActive(false);
      });
    }, 3500);
    return () => clearTimeout(timer);
  }, [fadeAnim]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, backgroundColor: myColors.background, shadowColor: myColors.onPrimary }]}> 
      <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/4473/4473543.png' }} style={styles.image} />
      <Text style={[styles.text, { color: myColors.onPrimary }]}>Hai ottenuto un nuovo trofeo!</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 12,
    margin: 16,
    elevation: 4,
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    zIndex: 9999,
  },
  image: {
    width: 40,
    height: 40,
    marginRight: 12,
    resizeMode: 'contain',
  },
  text: {
    fontSize: 16,
    flex: 1,
    fontWeight: 'bold',
  },
  close: {
    fontSize: 22,
    marginLeft: 10,
    padding: 2,
  },
});
