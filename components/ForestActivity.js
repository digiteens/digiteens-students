import { StyleSheet, Text, View, Pressable, Image, Dimensions, Platform, AppState, Alert, BackHandler } from 'react-native';
import { useState, useEffect, useRef, useCallback } from 'react';
import { getStudentActivityAnswers, postNewTree, assignBadge, publishMessage, updateTreeStatus } from '@/firebase/firebaseConfig';
import IntroTextCard from './IntroTextCard';
import { useSession } from '@/context/ctx';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ButtonDuo, ButtonTypeDuo } from './uiElements/ButtonDuo';
import { useStyles } from '@/constants/Styles';
import { ColorsDuo } from '@/constants/Colors';
import { useColorScheme } from 'react-native';
import { useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { useKeepAwake } from '@sayem314/react-native-keep-awake';


const dayjs = require('dayjs');
const screenWidth = Dimensions.get('window').width;

function ForestActivity(props) {
    useKeepAwake();

    const { user, setUser, classe } = useSession();
    const myColors = props.myColors;
    const introText = props.activity.introText;

    const [view, setView] = useState('intro');
    const [timestamp, setTimestamp] = useState('');
    const [duration, setDuration] = useState(30);
    const [interrupted, setInterrupted] = useState(false);
    const [prevCurrency, setPrevCurrency] = useState(0);

    useEffect(() => {
        setView('intro');
        const getMyResults = async () => {
            const myResult = await getStudentActivityAnswers(user.id, "programmate/" + classe.programmate + '/' + props.activity.id);
            if (myResult !== 'no data') {
                setPrevCurrency(15);
            }
        }
        getMyResults();
    }, []);

    switch (view) {
        case 'intro':
            return (
                <IntroTextCard action={() => setView('timerconfig')} myColors={myColors} text={introText} />
            );
        case 'timerconfig':
            return (
                <ConfigTimer action={async (duration) => {
                    setView('timer');
                    setDuration(duration);
                    const now = dayjs().format('YYYY/MM/DD HH:mm:ss');
                    setTimestamp(now);
                    try {
                        await postNewTree(user.id, "programmate/" + classe.programmate + '/' + props.activity.id, { data: now, timer: duration, tipoAlbero: "in crescita" });
                        if (prevCurrency === 0) {
                            setUser(u => {
                                const newU = { ...u };
                                newU['punti'] += 15;
                                return newU;
                            });
                            if ((user.badgeottenuti && !user.badgeottenuti.includes('b1')) || !user.badgeottenuti) {
                                await assignBadge(user.id, 'b1');
                                setUser(user => {
                                    const myU = user;
                                    if (myU.badgeottenuti && myU.badgeottenuti != []) {
                                        myU.badgeottenuti = [...myU.badgeottenuti, 'b1'];
                                    }
                                    else {
                                        myU.badgeottenuti = ['b1'];
                                    }
                                    return myU;
                                });
                            }
                            if ((user.badgeottenuti && !user.badgeottenuti.includes('b2')) || !user.badgeottenuti) {
                                await assignBadge(user.id, 'b2');
                                setUser(user => {
                                    const myU = user;
                                    if (myU.badgeottenuti && myU.badgeottenuti != []) {
                                        myU.badgeottenuti = [...myU.badgeottenuti, 'b2'];
                                    }
                                    else {
                                        myU.badgeottenuti = ['b2'];
                                    }
                                    return myU;
                                });
                            }
                        }

                        await publishMessage(classe.id, {
                            timestamp: dayjs().format("YYYY/MM/DD HH:mm"),
                            message: "risultati",
                        });
                    } catch (error) {
                        console.error("Error starting new tree:", error);
                    }
                }} myColors={myColors} />
            );
        case 'timer':
            return (
                <MyTimer
                    action={async (interrupted = false) => {
                        setInterrupted(interrupted);
                        setView('posttimer');
                        try {
                            await updateTreeStatus(user.id, "programmate/" + classe.programmate + '/' + props.activity.id, timestamp, interrupted ? 'danneggiato' : 'sano');
                        } catch (error) {
                            console.error("Error updating tree status:", error);
                        }
                    }}
                    myColors={myColors}
                    duration={duration}
                    timestamp={timestamp}
                    user={user}
                    classe={classe}
                    activity={props.activity}
                />
            );
        case 'posttimer':
            return (
                <PostTimer action={() => {
                    setTimestamp('');
                    setDuration(30);
                    setInterrupted(false);
                    setView('timerconfig');
                }} myColors={myColors} duration={duration} interrupted={interrupted} />
            );
        default:
            break;
    }
}

function ConfigTimer(props) {
    const [minutes, setMinutes] = useState(5);
    const minMinutes = 1;
    const maxMinutes = 60;
    const step = 1;
    const isDarkMode = useColorScheme() === 'dark';
    const colors = isDarkMode ? ColorsDuo.dark : ColorsDuo.light;
    const duoStyles = useStyles();

    const handleDecrease = () => {
        setMinutes(m => Math.max(minMinutes, m - step));
    };
    const handleIncrease = () => {
        setMinutes(m => Math.min(maxMinutes, m + step));
    };

    return (
        <SafeAreaView style={duoStyles.container}>
            <Text style={[styles.configTitle, { color: colors.text, fontSize: 30 }]} allowFontScaling={true} adjustsFontSizeToFit={true}>
                Imposta la durata della sessione
            </Text>
            <View style={{ flex: 1, justifyContent: 'center' }}>

                <View style={[styles.configCard, { borderWidth: 0 }]}>


                    <View style={styles.configTimerCard}>
                        <Pressable
                            onPress={handleDecrease}
                            style={[
                                styles.configControlButton,
                                { backgroundColor: colors.primaryButton, borderColor: colors.primaryButtonBorder },
                                minutes === minMinutes && styles.configControlButtonDisabled
                            ]}
                            disabled={minutes === minMinutes}
                        >
                            <Text style={[styles.configControlButtonText, { color: colors.primaryButtonText }]}>-</Text>
                        </Pressable>

                        <View style={[styles.configMinutesContainer, { backgroundColor: colors.stepNotCompletedIconBackgroundAlpha, borderColor: colors.stepNotCompletedIconBorder }]}>
                            <Text style={[styles.configMinutes, { color: colors.text }]} allowFontScaling={true} adjustsFontSizeToFit={true}>
                                {minutes}
                            </Text>
                            <Text style={[styles.configMinutesLabel, { color: colors.text }]}>min</Text>
                        </View>

                        <Pressable
                            onPress={handleIncrease}
                            style={[
                                styles.configControlButton,
                                { backgroundColor: colors.primaryButton, borderColor: colors.primaryButtonBorder },
                                minutes === maxMinutes && styles.configControlButtonDisabled
                            ]}
                            disabled={minutes === maxMinutes}
                        >
                            <Text style={[styles.configControlButtonText, { color: colors.primaryButtonText }]}>+</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
            <View style={[styles.configButtonContainer, { paddingBottom: 200 }]}>
                <ButtonDuo
                    onPress={() => props.action(minutes)}
                    title="Avvia timer"
                    type={ButtonTypeDuo.PRIMARY}
                />
            </View>
        </SafeAreaView>
    );
}

function MyTimer(props) {
    const duration = props.duration;
    const startTime = props.timestamp;
    const [secondsLeft, setSecondsLeft] = useState(duration * 60);
    const intervalRef = useRef(null);
    const [isRunning, setIsRunning] = useState(true);
    const hasCompleted = useRef(false);
    const acceptableDiff = 10; // secondi di tolleranza
    const isDarkMode = useColorScheme() === 'dark';
    const colors = isDarkMode ? ColorsDuo.dark : ColorsDuo.light;
    const duoStyles = useStyles();
    const router = useRouter();
    const navigation = useNavigation();

    const handleStop = useCallback(() => {
        setIsRunning(false);
        clearInterval(intervalRef.current);
        if (!hasCompleted.current) {
            hasCompleted.current = true;
            props.action(true);
        }
    }, [props]);

    const handleBackPress = useCallback(async () => {
        if (isRunning && !hasCompleted.current) {
            Alert.alert(
                'Sessione Interrotta',
                'Hai interrotto il timer prima della fine. Il tuo albero è morto!',
                [

                    {
                        text: 'Ok',
                        style: 'destructive',
                        onPress: async () => {
                            // Kill the tree
                            setIsRunning(false);
                            clearInterval(intervalRef.current);
                            if (!hasCompleted.current) {
                                hasCompleted.current = true;
                                try {
                                    await updateTreeStatus(props.user.id, "programmate/" + props.classe.programmate + '/' + props.activity.id, startTime, 'danneggiato');
                                } catch (error) {
                                    console.error("Error updating tree status:", error);
                                }
                                // Navigate back
                                router.back();
                            }
                        }
                    }
                ],
                { cancelable: false }
            );
            return true; // Prevent default back behavior
        }
        return false; // Allow default back behavior
    }, [isRunning, hasCompleted, props, startTime, router]);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                const now = dayjs();
                const start = dayjs(startTime, 'YYYY/MM/DD HH:mm:ss');
                const expectedSecondsLeft = Math.max(0, duration * 60 - now.diff(start, 'second'));
                const diff = Math.abs(secondsLeft - expectedSecondsLeft);
                if (diff > acceptableDiff) {
                    // Differenza troppo grande, interrompi
                    handleStop();
                } else {
                    // Timer ok, aggiorna al valore atteso
                    setSecondsLeft(expectedSecondsLeft);
                }
                if (expectedSecondsLeft <= 0) {
                    clearInterval(intervalRef.current);
                    setIsRunning(false);
                    if (!hasCompleted.current) {
                        hasCompleted.current = true;
                        props.action(false);
                    }
                }
            }, 1000);
        }
        return () => clearInterval(intervalRef.current);
    }, [isRunning, secondsLeft, startTime, duration, handleStop]);

    // Listen for app state changes (background/foreground)
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'background' || nextAppState === 'inactive') {
                // App went to background, kill the tree
                if (isRunning && !hasCompleted.current) {
                    handleStop();
                }
            }
        });

        return () => {
            subscription.remove();
        };
    }, [isRunning, handleStop]);

    // Handle back button press during active session (Android hardware back button)
    useEffect(() => {
        if (Platform.OS === 'android') {
            const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
            return () => backHandler.remove();
        }
    }, [handleBackPress]);

    // Handle navigation events (header back button and iOS swipe back)
    useEffect(() => {
        if (!isRunning || hasCompleted.current) {
            // Don't set up listener if timer is not running or already completed
            return;
        }

        const unsubscribe = navigation.addListener('beforeRemove', (e) => {
            // Prevent default navigation
            e.preventDefault();

            // Show alert
            Alert.alert(
                'Sessione attiva',
                'Sei sicuro di voler uscire? Il tuo albero morirà!',
                [
                    {
                        text: 'Annulla',
                        style: 'cancel',
                        onPress: () => {
                            // Do nothing, stay on screen
                        }
                    },
                    {
                        text: 'Esci',
                        style: 'destructive',
                        onPress: async () => {
                            // Kill the tree
                            setIsRunning(false);
                            clearInterval(intervalRef.current);
                            if (!hasCompleted.current) {
                                hasCompleted.current = true;
                                try {
                                    await updateTreeStatus(props.user.id, "programmate/" + props.classe.programmate + '/' + props.activity.id, startTime, 'danneggiato');
                                } catch (error) {
                                    console.error("Error updating tree status:", error);
                                }
                                // Navigate back
                                router.back();
                            }
                        }
                    }
                ],
                { cancelable: false }
            );
        });

        return unsubscribe;
    }, [navigation, isRunning, hasCompleted, props, startTime, router]);

    const minutes = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const seconds = (secondsLeft % 60).toString().padStart(2, '0');

    // Immagine da mostrare durante il timer
    const timerImageUrl = 'https://cdn-icons-png.flaticon.com/512/4591/4591885.png';

    return (
        <View style={duoStyles.container}>
            <View style={[styles.timerCard, { borderWidth: 0 }]}>
                <View style={[styles.timerImageContainer, { backgroundColor: ColorsDuo.light.stepNotCompletedIconBackgroundAlpha }]}>
                    <Image
                        source={{ uri: timerImageUrl }}
                        style={styles.timerImage}
                        accessibilityLabel="Albero in crescita"
                    />
                </View>

                <Text style={[styles.timerTitle, { color: colors.text }]} allowFontScaling={true} adjustsFontSizeToFit={true}>
                    Il tuo albero sta crescendo
                </Text>

                <Text style={[styles.timerSubtitle, { color: colors.text }]} allowFontScaling={true} adjustsFontSizeToFit={true}>
                    Non abbandonarlo! Ricorda di tenere lo smartphone sbloccato e l'app aperta.
                </Text>

                <View style={[styles.timerDisplayContainer, { backgroundColor: ColorsDuo.light.stepNotCompletedIconBackgroundAlpha, borderColor: ColorsDuo.light.stepNotCompletedIconBorder }]}>
                    <Text style={[styles.timerValue, { color: colors.text }]}>
                        {minutes}:{seconds}
                    </Text>
                    <Text style={[styles.timerLabel, { color: colors.text }]}>Tempo rimanente</Text>
                </View>
            </View>

            <View style={[styles.timerButtonContainer, { paddingBottom: 200 }]}>
                <ButtonDuo
                    onPress={handleStop}
                    title="Interrompi"
                    type={ButtonTypeDuo.PRIMARY}
                />
            </View>
        </View>
    );
}

function PostTimer(props) {
    const isDarkMode = useColorScheme() === 'dark';
    const colors = isDarkMode ? ColorsDuo.dark : ColorsDuo.light;
    const duoStyles = useStyles();

    let title = '';
    let message = '';
    let buttonType = ButtonTypeDuo.PRIMARY;

    if (props.interrupted) {
        title = 'Sessione interrotta';
        message = 'Hai interrotto il timer prima della fine.\nIl tuo albero è morto!';
    } else {
        title = 'Complimenti!';
        message = 'Hai completato la sessione senza interruzioni.\nGuarda che bello il tuo albero!';
        buttonType = ButtonTypeDuo.SUCCESS;
    }

    // Scegli l'immagine in base al risultato
    const imageUrl = props.interrupted
        ? 'https://cdn-icons-png.flaticon.com/512/4591/4591856.png'
        : 'https://cdn-icons-png.flaticon.com/512/4591/4591920.png';

    return (
        <SafeAreaView style={duoStyles.container}>
            <Text style={[styles.postTimerTitle, { fontSize: 40, color: props.interrupted ? 'rgb(245, 96, 66)' : colors.successButton }]} allowFontScaling={true} adjustsFontSizeToFit={true}>
                {title}
            </Text>
            <View style={{ flex: 1, justifyContent: 'center' }}>

                <View style={[styles.postTimerCard, { borderWidth: 0 }]}>


                    <View style={[
                        styles.postTimerImageContainer,
                        {
                            backgroundColor: props.interrupted
                                ? colors.stepNotCompletedIconBackgroundAlpha
                                : colors.stepNotCompletedIconBackgroundGreen + '40',
                            borderColor: props.interrupted
                                ? colors.stepNotCompletedIconBorder
                                : colors.stepNotCompletedIconBorderGreen
                        }
                    ]}>
                        <Image
                            source={{ uri: imageUrl }}
                            style={styles.postTimerImage}
                            accessibilityLabel={props.interrupted ? 'Albero morto' : 'Albero cresciuto'}
                        />
                    </View>

                    <Text style={[styles.postTimerMessage, { color: colors.text }]} allowFontScaling={true} adjustsFontSizeToFit={true}>
                        {message}
                    </Text>
                </View>
            </View>
            <View style={styles.postTimerButtonContainer}>
                <ButtonDuo
                    onPress={props.action}
                    title="Nuova sessione"
                    type={buttonType}
                />
            </View>
        </SafeAreaView>
    );

}

export default ForestActivity;

const styles = StyleSheet.create({
    // Config Timer Styles
    configCard: {
        width: '100%',
        borderRadius: 16,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1.5,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 8,
        elevation: Platform.OS === 'android' ? 0 : 4,
    },
    configTitle: {
        fontSize: 24,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 32,
        letterSpacing: 0.3,
    },
    configTimerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    configControlButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 1,
        borderBottomWidth: 5,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 4,
        elevation: Platform.OS === 'android' ? 0 : 3,
    },
    configControlButtonDisabled: {
        opacity: 0.5,
    },
    configControlButtonText: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    configMinutesContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        marginHorizontal: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderBottomWidth: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 4,
        elevation: Platform.OS === 'android' ? 0 : 3,
    },
    configMinutes: {
        fontSize: 48,
        fontWeight: 'bold',
        lineHeight: 56,
    },
    configMinutesLabel: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 4,
    },
    configButtonContainer: {
        width: '100%',
        paddingHorizontal: 10,
    },

    // Timer Styles
    timerCard: {
        width: '100%',
        borderRadius: 16,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1.5,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 8,
        elevation: Platform.OS === 'android' ? 0 : 4,
        alignItems: 'center',
    },
    timerImageContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 2,
        borderBottomWidth: 8,
    },
    timerImage: {
        width: 100,
        height: 100,
        resizeMode: 'contain',
    },
    timerTitle: {
        fontSize: 26,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 12,
        letterSpacing: 0.3,
    },
    timerSubtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 22,
        paddingHorizontal: 8,
    },
    timerDisplayContainer: {
        width: '100%',
        borderRadius: 16,
        padding: 24,
        borderWidth: 2,
        borderBottomWidth: 8,
        alignItems: 'center',
        marginBottom: 8,
    },
    timerValue: {
        fontSize: 64,
        fontWeight: 'bold',
        letterSpacing: 4,
        marginBottom: 8,
    },
    timerLabel: {
        fontSize: 18,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    timerButtonContainer: {
        width: '100%',
        paddingHorizontal: 10,
    },

    // Post Timer Styles
    postTimerCard: {
        width: '100%',
        borderRadius: 16,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1.5,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 8,
        elevation: Platform.OS === 'android' ? 0 : 4,
        alignItems: 'center',
    },
    postTimerTitle: {
        fontSize: 32,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 24,
        letterSpacing: 0.5,
    },
    postTimerImageContainer: {
        width: 160,
        height: 160,
        borderRadius: 80,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        borderWidth: 2,
        borderBottomWidth: 8,
    },
    postTimerImage: {
        width: 120,
        height: 120,
        resizeMode: 'contain',
    },
    postTimerMessage: {
        fontSize: 18,
        textAlign: 'center',
        lineHeight: 26,
        paddingHorizontal: 8,
    },
    postTimerButtonContainer: {
        width: '100%',
        paddingHorizontal: 10,
    },
})
