import { useEffect, useState } from "react";
import { Text, ScrollView, StyleSheet, View, ActivityIndicator, Modal, Platform } from "react-native";
import { Colors, ColorsDuo} from '@/constants/Colors';
import { getShopItems } from "@/firebase/firebaseConfig";
import { SafeAreaView } from "react-native-safe-area-context";
import SegmentedControl from '@react-native-segmented-control/segmented-control';


import ShopAvatar from '@/components/shopAvatar';
import ShopSfondi from '@/components/shopSfondi';
import CurrencyLogo from '@/components/CurrencyLogo';
import { useSession } from "@/context/ctx";
import { useStyles } from "@/constants/Styles";
import { ButtonDuo, ButtonTypeDuo, CircularButtonDuoMini } from "@/components/uiElements/ButtonDuo";

export default function ShopScreen() {
    const [loading, setLoading] = useState(true);
    const [avatar, setAvatar] = useState([]);
    const [sfondi, setSfondi] = useState([]);
    const { mode, user } = useSession();
    const [selectedView, setSelectedView] = useState(0);
    const [showMoreInfo, setShowMoreInfo] = useState(false);
    const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;
    const duoColors = ColorsDuo.light;
    const stylesDuo = useStyles();

    useEffect(() => {
        console.log("Fetching shop items...");
        const getMyShopItems = async () => {
            setLoading(true);
            try {
                const items = await getShopItems();
                setAvatar(items.avatar);
                setSfondi(items.sfondi);
            }
            catch (e) {
                console.error("Error while fetching data: e");
            }
            finally {
                setLoading(false);
            }
        }
        getMyShopItems();
    }, []);

    if (loading) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: myColors.background }}>
                <ActivityIndicator size="large" color={myColors.onPrimary} />
            </SafeAreaView>
        );
    }
    else {
        return (
            <View style={{ flex: 1, backgroundColor: myColors.background }}>
                <Modal
                    visible={showMoreInfo}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={() => setShowMoreInfo(false)}
                >
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                        <View style={{ backgroundColor: myColors.background, padding: 20, borderRadius: 10, maxWidth: '80%' }}>
                            <Text style={{ color: myColors.onPrimary, fontSize: 16, marginBottom: 10 }}>
                                Qui puoi equipaggiare tutto quello che hai già comprato oppure spendere i tuoi punti per fare acquisti. Potrai guadagnare altri punti partecipando alle attività nella home.
                            </Text>
                            <ButtonDuo
                                title="Chiudi"
                                onPress={() => setShowMoreInfo(false)}
                                type={ButtonTypeDuo.PRIMARY}
                            />
                        </View>
                    </View>
                </Modal>

                <View style={{ justifyContent: "space-around", flexDirection: 'row', alignItems: 'center' }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: myColors.onPrimary, ...styles.shopCounterText }}
                            allowFontScaling={true}
                            adjustsFontSizeToFit={true}
                        >
                            {user?.punti ?? 0}
                        </Text>
                        <CurrencyLogo dim={25} />
                    </View>

                    <CircularButtonDuoMini
                        name="question"
                        onPress={() => setShowMoreInfo(true)}
                        type={ButtonTypeDuo.STEP_NOT_COMPLETED}
                        style={{ width: 40, height: 40 }}
                        iconSize={18}
                    />
                </View>

                <SegmentedControl
                    values={['Avatar ', 'Sfondi ']}
                    selectedIndex={selectedView}
                    onChange={event => setSelectedView(event.nativeEvent.selectedSegmentIndex)}
                    tintColor={ Platform.OS != 'ios' ? stylesDuo.primaryButton.backgroundColor : undefined} // Colore del segmento selezionato
                    backgroundColor={Platform.OS === 'ios' ? 'transparent' : "#ccc"}
                    style={{marginHorizontal: 10, marginTop: 5, marginBottom: 5}}
                />

                <ScrollView style={styles.shopView} contentContainerStyle={{  ...styles.shopPage }}>
                    {selectedView === 0 ? (
                        <ShopAvatar myColors={myColors} avatar={avatar} />
                    ) : (
                        <ShopSfondi myColors={myColors} sfondi={sfondi} />
                    )}
                </ScrollView>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    shopView: {
        flex: 1
    },
    shopPage: {
        flexGrow: 1
    },
    shopTitle: {
        fontSize: 30,
        fontWeight: '500',
        textAlign: "center"
    },
    shopTextSmall: {
        fontSize: 15,
        margin: 10,
        textAlign: "center"
    },
    shopCounterContainer: {
        justifyContent: "space-around",
        flexDirection: "row"
    },
    shopCounter: {
        borderWidth: 2,
        borderRadius: 5,
        margin: 10
    },
    shopCounterText: {
        fontSize: 25,
        padding: 10,
        textAlign: "center",
        minWidth: 60,
        flexShrink: 1
    },
    coinImageInCounter: {
        width: 25,
        height: 25
    },
    coinImageInText: {
        width: 15,
        height: 15
    },
    studentCardsLayout: {
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-around',
        marginTop: 10
    },
});
