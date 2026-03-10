import { useEffect, useState } from "react";
import { Text, ScrollView, StyleSheet, View, ActivityIndicator, Dimensions, Platform, ImageBackground } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from '@/context/ctx';
import { Colors, ColorsDuo } from '@/constants/Colors';
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";

import { getStudentiClasse, listenToMessages } from "@/firebase/firebaseConfig";
import StudentCard from "@/components/StudentCard";

const ImmagineBG = require('@/assets/images/ImmagineBG.png');

const screenWidth = Dimensions.get('window').width;
const CARD_GAP = 12;
const HORIZONTAL_PADDING = 50; // 16px on each side (paddingHorizontal: 16)
const NUM_COLUMNS = 3; // Always 2 columns per row
// Calculate card width accounting for gaps between cards
const CARD_WIDTH = Math.floor((screenWidth - HORIZONTAL_PADDING - (CARD_GAP * (NUM_COLUMNS - 1))) / NUM_COLUMNS);

interface Studente {
    nome: string;
    cognome: string;
    propic?: string;
    cover?: string;
    username?: string;
}

interface Message {
    message: {
        message: string;
    };
}

export default function ClasseScreen() {
    const { mode, classe } = useSession();
    console.log("Rendering ClasseScreen for classe: ", classe);
    if (!classe) {
        return null;
    }

    const [loading, setLoading] = useState(true);
    const [studenti, setStudenti] = useState<Studente[]>([]);
    const [lista, setLista] = useState(classe.id); // Lista selezionata
    const [messages, setMessages] = useState<Message[]>([]); // Messaggi ricevuti

    const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;
    const duoColors = mode == false ? ColorsDuo.light : ColorsDuo.dark;

    useEffect(() => {
        const getClasse = async (classeId: string) => {
            setLoading(true);
            try {
                const myStudenti = await getStudentiClasse(classeId);
                setStudenti(myStudenti);
            }
            catch (e) {
                console.error("Error fetching data: ", e);
            }
            finally {
                setLoading(false);
            }
        }
        getClasse(classe.id);
    }, [classe]);

    useEffect(() => {
        if (!lista) return;
        // Ascolta i messaggi della lista selezionata
        const unsubscribe = listenToMessages(lista, setMessages);
        // Cleanup quando si cambia lista o si esce dalla pagina
        return () => unsubscribe && unsubscribe();
    }, [lista]);

    useEffect(() => {
        if (messages.some(m => m.message.message === 'profilo')) {
            // Ricarica la classe se ci sono messaggi di tipo "profilo"
            setLoading(true);
            getStudentiClasse(classe.id).then(myStudenti => {
                setStudenti(myStudenti);
                setLoading(false);
            }).catch(e => {
                console.error("Error fetching data: ", e);
                setLoading(false);
            });
        }
    }, [messages])

    if (loading) {
        return (
            <ImageBackground
                source={ImmagineBG}
                style={{ flex: 1 }}
                imageStyle={{ opacity: 0.11, resizeMode: 'cover' }}
            >
                <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: 'transparent' }}>
                    <ActivityIndicator size="large" color={myColors.primary} />
                </View>
            </ImageBackground>
        );
    }
    else {
        return (
            <ImageBackground
                source={ImmagineBG}
                style={{ flex: 1 }}
                imageStyle={{ opacity: 0.11, resizeMode: 'cover' }}
            >
                <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }} edges={['top', 'left', 'right']}>
                {/* Header Card */}
                <View style={[styles.headerCard, { backgroundColor: duoColors.stepNotCompletedIconBackground, borderColor: duoColors.stepNotCompletedIconBorder }]}>

                    <View style={styles.headerTextContainer}>
                        <Text
                            style={[styles.classeText, { color: duoColors.stepNotCompletedIconCheckmark }]}
                            allowFontScaling={true}
                            adjustsFontSizeToFit={true}
                        >
                            Classe {classe.nome}
                        </Text>
                        <View style={styles.locationContainer}>
                            <FontAwesome6 name="location-dot" size={14} color={duoColors.stepNotCompletedIconCheckmark} style={styles.locationIcon} />
                            <Text
                                style={[styles.classeTextSmall, { color: duoColors.stepNotCompletedIconCheckmark }]}
                                allowFontScaling={true}
                                adjustsFontSizeToFit={true}
                            >
                                {classe.scuola}, {classe.citta}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Students Count Badge */}
                {studenti.length > 0 && (
                    <View style={styles.countBadge}>
                        <Text style={[styles.countText, { color: myColors.onPrimary }]}>
                            {studenti.length} {studenti.length === 1 ? 'studente' : 'studenti'}
                        </Text>
                    </View>
                )}

                <ScrollView
                    style={styles.classeView}
                    contentContainerStyle={[styles.classePage, { backgroundColor: 'transparent', paddingBottom: 100 }]}
                    contentInsetAdjustmentBehavior="never"
                    showsVerticalScrollIndicator={false}
                >
                    {studenti.length > 0 ? (
                        <View style={styles.studentCardsLayout}>
                            {studenti
                                .sort((a, b) => a.cognome === b.cognome ? (a.nome > b.nome ? 1 : -1) : (a.cognome > b.cognome ? 1 : -1))
                                .map((s, i) => (
                                    <View key={i} style={styles.studentCardWrapper}>
                                        <StudentCard
                                            nome={s.nome}
                                            cognome={s.cognome}
                                            propic={s.propic ? s.propic : "https://cdn-icons-png.flaticon.com/512/4869/4869736.png"}
                                            cover={s.cover ? s.cover : "https://static.vecteezy.com/system/resources/previews/019/887/657/non_2x/simple-monochrome-lines-background-free-vector.jpg"}
                                            myColors={myColors}
                                            duoColors={duoColors}
                                            cardWidth={CARD_WIDTH}
                                        />
                                    </View>
                                ))
                            }
                        </View>
                    ) : (
                        <View style={styles.emptyState}>
                            <FontAwesome6 name="users-slash" size={48} color={myColors.onSecondary} />
                            <Text style={[styles.emptyStateText, { color: myColors.onSecondary }]}>
                                Nessuno studente trovato
                            </Text>
                        </View>
                    )}
                </ScrollView>
            </SafeAreaView>
            </ImageBackground>
        );
    }
}

const styles = StyleSheet.create({
    headerCard: {
        marginHorizontal: 16,
        marginTop: 12,
        marginBottom: 8,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerIconContainer: {
        marginRight: 16,
    },
    iconWrapper: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTextContainer: {
        flex: 1,
    },
    classeText: {
        fontSize: 28,
        fontWeight: '700',
        marginBottom: 6,
        letterSpacing: 0.3,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    locationIcon: {
        marginRight: 6,
    },
    classeTextSmall: {
        fontSize: 16,
        fontWeight: '400',
        lineHeight: 22,
    },
    countBadge: {
        alignSelf: 'center',
        marginVertical: 12,
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: 'rgba(51, 168, 103, 0.1)',
    },
    countText: {
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: 0.5,
    },
    classeView: {
        flex: 1,
    },
    classePage: {
        flexGrow: 1,
        alignItems: 'center',
        paddingBottom: Platform.OS === 'ios' ? 0 : screenWidth * 0.3,
    },
    studentCardsLayout: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        columnGap: '4%',
    },
    studentCardWrapper: {
        width: CARD_WIDTH,
        marginBottom: CARD_GAP,

    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyStateText: {
        fontSize: 16,
        fontWeight: '500',
        marginTop: 16,
        textAlign: 'center',
    },
});
