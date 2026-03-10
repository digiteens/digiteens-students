import { Modal, StyleSheet, View, Pressable, Text, Switch, Animated, Dimensions } from "react-native";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRef, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "@/context/ctx";
import Constants from 'expo-constants';

const tabBarIconSize = 28;

function HomePageModal(props) {
    const {mode, setMode, soundOn, setSoundOn} = useSession();
    const myColors = props.myColors;
    const slideAnim = useRef(new Animated.Value(-Dimensions.get('window').width)).current;

    useEffect(() => {
      if (props.visible) {
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }).start();
      } else {
        Animated.timing(slideAnim, {
          toValue: -Dimensions.get('window').width,
          duration: 250,
          useNativeDriver: true,
        }).start();
      }
    }, [props.visible, slideAnim]);

    return (
      <Modal
        animationType="none"
        transparent={true}
        visible={props.visible}
        onRequestClose={() => {props.setVisible(true);}}>
        <View style={styles.overlayFade}>
          <View style={{flexDirection: 'row', height: '100%'}}>
            <Animated.View style={[
              styles.modalContent,
              {
                transform: [{ translateX: slideAnim }],
                backgroundColor: myColors.primaryDarker
              }
            ]}>
              <SafeAreaView style={{ flex: 1, paddingTop: Constants.statusBarHeight }}>
                <Pressable onPress={() => props.setVisible(false)} style={[styles.modalCloseButton, {backgroundColor: myColors.primary,}]}> 
                  <FontAwesome size={tabBarIconSize} name="close" color={myColors.onPrimary} />
                </Pressable>
                <View style={styles.settingsContainer}>
                  <View style={styles.optionRow}>
                    <FontAwesome name={mode ? 'moon-o' : 'sun-o'} size={24} color={myColors.onPrimary} style={styles.optionIcon} />
                    <Text
                      style={{...styles.settingsLabel, color: myColors.onPrimary, flex: 1}}
                      allowFontScaling={true}
                      adjustsFontSizeToFit={true}
                    >Modalità scura</Text>
                    <Switch
                      trackColor={{ false: myColors.primaryLighter, true: myColors.primary }}
                      thumbColor={mode ? myColors.onPrimary : myColors.primaryLighter}
                      ios_backgroundColor={myColors.primaryLighter}
                      onValueChange={() => setMode(mode => !mode)}
                      value={mode}
                      style={styles.optionSwitch}
                    />
                  </View>
                  <View style={styles.optionRow}>
                    <FontAwesome name={soundOn ? 'volume-up' : 'volume-off'} size={24} color={myColors.onPrimary} style={styles.optionIcon} />
                    <Text
                      style={{...styles.settingsLabel, color: myColors.onPrimary, flex: 1}}
                      allowFontScaling={true}
                      adjustsFontSizeToFit={true}
                    >Suoni</Text>
                    <Switch
                      trackColor={{ false: myColors.primaryLighter, true: myColors.primary }}
                      thumbColor={soundOn ? myColors.onPrimary : myColors.primaryLighter}
                      ios_backgroundColor={myColors.primaryLighter}
                      onValueChange={() => setSoundOn(soundOn => !soundOn)}
                      value={soundOn}
                      style={styles.optionSwitch}
                    />
                  </View>
                </View>
              </SafeAreaView>
            </Animated.View>
            <Pressable onPress={() => props.setVisible(false)} style={{flex: 1}} />
          </View>
        </View>
      </Modal>
    );
};

const styles = StyleSheet.create({
  overlayFade: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
  },
  modalContent: {
    height: '100%',
    width: '85%',
    alignSelf: 'center',
    borderRadius: 0,
    overflow: 'hidden',
  },
  modalCloseButton: {
    margin: 10,
    borderRadius: 5,
    height: 50,
    width:50,
    alignItems: 'center',
    justifyContent: 'center'
  },
  settingsLabel: {
    fontSize: 18,
    marginLeft: 8,
    textAlign: 'left',
    width: '100%'
  },
  settingsContainer: {
    padding: 20,
    justifyContent: 'center',
    gap: 16
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 48
  },
  optionIcon: {
    marginRight: 10
  },
  optionSwitch: {
    marginLeft: 10
  }
});

  export default HomePageModal;
