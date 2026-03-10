import { SafeAreaView } from "react-native-safe-area-context";

import { Image, ImageBackground, StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { IconButton } from "@react-native-material/core";
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { Platform } from "react-native";
import { router } from 'expo-router';

import { Colors, ColorsDuo } from '@/constants/Colors';

import { getAuth, signOut } from "firebase/auth";
import { restoreDemoData } from '@/firebase/firebaseConfig';
import { useSession } from '@/context/ctx';
import React, { useEffect, useState } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import BadgeScreen from "@/components/uiElements/achievements";
import PersonalData from "@/components/uiElements/personalData";
import { useStyles } from "@/constants/Styles";
import { CircularButtonDuo, CircularButtonDuoResizable } from "@/components/uiElements/ButtonDuo";
import { CircularButtonDuoMini } from "@/components/uiElements/ButtonDuo";

const PROFILE_SIZE = 150;




export default function ProfileScreen() {
    const { mode, user, setUser, classe, setClasse } = useSession();
    const [selectedView, setSelectedView] = useState(0);
    const stylesDuo = useStyles();


    const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;

    if (!user) {
        return null;
    }
    useEffect(() => {
        console.log("ProfileScreen mounted or user changed: ", user.id);
        console.log("Current classe: ", classe);
    }, [classe, user]);


    console.log("Rendering ProfileScreen for user: ", user.id);

    const handleLogout = async (event: any) => {
        event.preventDefault();
        try {
            //await restoreDemoData();
        } catch (e) {
            console.error('Errore nel ripristino dei dati demo:', e);
        }
        const auth = getAuth();
        signOut(auth).then(() => {
            setClasse(null);
            setUser(null);
        }).catch((error) => {
            console.error("Error during sign-out");
        });
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: myColors.background }}>
            <View style={{ flexDirection: 'row', marginBottom: 10, padding: 8, minHeight: '25%', maxHeight: '30%' }}>
                <ImageBackground
                    style={[styles.imageBackground, { flexDirection: 'column' }]}
                    imageStyle={{ borderRadius: 12, opacity: 1 }}
                    source={{ uri: user.coverpic }}
                    resizeMode="cover"
                >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 10, height: '100%' }}>
                        <View style={{ flex: 1 }} />
                        <View style={{ flex: 3, alignItems: 'center', justifyContent: 'center' }}>
                            <TouchableOpacity
                                onPress={() => router.push("/shop")}
                                style={styles.avatarContainer}
                            >
                                <Image style={styles.image} source={{ uri: user.propic }} />
                                <View style={styles.editIconOverlay}>
                                <CircularButtonDuoMini
                                    fontawasome="5"
                                    name="pencil"
                                    type="stepNotCompleted"
                                    onPress={() => router.push("/shop")}
                                    style={{ width: 40, height: 40 }}
                                    iconSize={18}
                                />                                </View>
                            </TouchableOpacity>
                            <View style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)', padding: 5, borderRadius: 10 }}>
                                <Text
                                    style={{ ...styles.profileNameHeader }}
                                    allowFontScaling={true}
                                    adjustsFontSizeToFit={true}
                                >
                                    {user.nome}{'\u00A0'}{user.cognome}
                                </Text>
                            </View>
                        </View>
                        <View style={{ flex: 1, alignItems: 'flex-start' }}>
                            <CircularButtonDuoResizable
                                fontawasome="5"
                                name="sign-out"
                                type="stepNotCompleted"
                                onPress={() => handleLogout({ preventDefault: () => { } })}
                                style={{ width: 60, height: 60 }}
                                iconSize={24}
                            />
                        </View>
                    </View>
                </ImageBackground>
            </View>
            <SegmentedControl
                values={['Trofei ', 'Dati personali ']}
                selectedIndex={selectedView}
                onChange={event => setSelectedView(event.nativeEvent.selectedSegmentIndex)}
                tintColor={ Platform.OS != 'ios' ? stylesDuo.primaryButton.backgroundColor : undefined} // Colore del segmento selezionato
                backgroundColor={Platform.OS === 'ios' ? 'transparent' : "#ccc"}
                style={{ marginHorizontal: 10}}
                appearance={Platform.OS === 'ios' ? 'light' : undefined}
            />

            {selectedView === 0 ? (
                <BadgeScreen />
            ) : (
                <PersonalData />
            )
            }



        </SafeAreaView >
    );
}





const styles = StyleSheet.create({

    avatarContainer: {
        position: 'relative',
        marginBottom: 10,
    },
    image: {
        width: PROFILE_SIZE / 1.3,
        height: PROFILE_SIZE / 1.3,
        borderRadius: (PROFILE_SIZE / 1.3) / 2,
    },
    editIconOverlay: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileNameHeader: {
        fontSize: 30,
        fontWeight: 'bold'
    },
    imageBackground: {
        width: '100%',
        height: '100%',
    },

});
