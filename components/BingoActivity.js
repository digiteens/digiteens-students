import { useState, useEffect } from "react";
import { Text, ScrollView, StyleSheet, View, Dimensions, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { postActivityResult, assignBadge, publishMessage, getStudentActivityAnswers } from "@/firebase/firebaseConfig";
import { useSession } from "@/context/ctx";
import { ColorsDuo } from "@/constants/Colors";
import { useStyles } from "@/constants/Styles";
import { ButtonDuo, ButtonTypeDuo } from "./uiElements/ButtonDuo";

import IntroTextCard from './IntroTextCard';
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";

const dayjs = require('dayjs');

const screenWidth = Dimensions.get('window').width;

function BingoActivity(props){
    const {user, setUser, classe, setReload, mode} = useSession();
    const router = useRouter();
    const duoColors = mode == false ? ColorsDuo.light : ColorsDuo.dark;
    const duoStyles = useStyles();
    const introText = props.activity.introText;
    const activityObj = props.activity.domande;

    const [view, setView] = useState('intro');
    const [answers, setAnswers] = useState([false, false, false, false, false, false, false, false, false, false, false, false, false, false]);
    const [savedMessage, setSavedMessage] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [prevCurrency, setPrevCurrency] = useState(0);

    useEffect(() => {
        setView('intro');
    }, []);

    const saveResult = async () => {
        const score = answers.reduce((count, a) => a ? ++count : count, 0);
        const currency = score === answers.length ? 15 : 10;
        try{
            await postActivityResult(user.id, "programmate/" + classe.programmate + '/' + props.activity.id, {answers: answers, punteggio: score, obtainedCurrency: currency, message: ''}, currency);
            if(currency > prevCurrency){
                setUser(u => {
                    const newU = {...u};
                    newU['punti'] += currency - prevCurrency;
                    return newU;
                });
                setPrevCurrency(p => currency + p);
            }
            if((user.badgeottenuti && !user.badgeottenuti.includes('b1')) || !user.badgeottenuti){
                await assignBadge(user.id, 'b1');
                setUser(user => {
                    const myU = user;
                    if(myU.badgeottenuti && myU.badgeottenuti != []){
                        myU.badgeottenuti = [...myU.badgeottenuti, 'b1'];
                    }
                    else{
                        myU.badgeottenuti = ['b1'];
                    }
                    return myU;
                });
            }
            if(currency === 15 && ((user.badgeottenuti && !user.badgeottenuti.includes('b2')) || !user.badgeottenuti)){
                await assignBadge(user.id, 'b2');
                setUser(user => {
                    const myU = user;
                    if(myU.badgeottenuti && myU.badgeottenuti != []){
                        myU.badgeottenuti = [...myU.badgeottenuti, 'b2'];
                    }
                    else{
                        myU.badgeottenuti = ['b2'];
                    }
                    myU.badgeottenuti = myU.badgeottenuti.filter((b, i, a) => a.indexOf(b) === i);
                    return myU;
                });
            }
            await publishMessage(classe.id, {
                timestamp: dayjs().format("YYYY/MM/DD HH:mm"),
                message: "risultati",
            });
            setReload(true);
            // Navigate back to home after successful save
            router.back();
        }
        catch(error){
            console.error("Error saving data:", error);
            setMessage('Errore nel salvataggio delle risposte.');
            setSavedMessage(true);
        }
    }

    useEffect(() => {
        if(savedMessage){
            setTimeout(() => setSavedMessage(false), 1500)
        }
    }, [savedMessage]);

    useEffect(() => {
        const getMyResults = async () => {
            const myResult = await getStudentActivityAnswers(user.id, "programmate/" + classe.programmate + '/' + props.activity.id);
            if(myResult !== 'no data'){
                setAnswers(myResult);
                setPrevCurrency(myResult.some(a => !a) ? 10 : 15);
            }
        }
        setLoading(true);
        getMyResults();
        setLoading(false);
    }, []);

    if(loading){
        return (
            <SafeAreaView style={[duoStyles.container, {justifyContent: "center", alignItems: "center"}]}>
                <ActivityIndicator size="large" color={duoColors.primaryButton} />
            </SafeAreaView>
        );
    }

    if(savedMessage){
        return(
            <SafeAreaView style={[duoStyles.container, styles.messageContainer]}>
                <Text style={[styles.messageText, {color: duoColors.text}]} allowFontScaling={true} adjustsFontSizeToFit={true}>{message}</Text>
            </SafeAreaView>
        );
    }

    switch(view){
        case 'intro':
            return (
                <IntroTextCard action={() => setView('bingo')} myColors={props.myColors} text={introText} />
            );
        case 'bingo':
            return (
                <View style={duoStyles.container}>
                    <View style={styles.headerContainer}>
                        <Text style={[styles.bingoTitle, {color: duoColors.text}]}>{props.activity.nome}</Text>
                        <Text
                            style={[styles.bingoSpieg, {color: duoColors.text}]}
                            allowFontScaling={true}
                            adjustsFontSizeToFit={true}
                            numberOfLines={5}
                        >
                            Ricordati di salvare ogni volta che fai delle modifiche!
                        </Text>
                    </View>
                    <ScrollView
                        style={styles.bingoView}
                        contentContainerStyle={[styles.bingoScrollView, {paddingBottom: 100}]}
                    >
                        {activityObj.map(d => <BingoSwitch key={d.id} id={d.id} testo={d.testo} duoColors={duoColors} answers={answers} setAnswers={setAnswers} />)}
                        <View style={{height: 20}} />
                    </ScrollView>
                    <View style={styles.buttonContainer}>
                        <ButtonDuo onPress={saveResult} title="Salva" type={ButtonTypeDuo.PRIMARY} />
                    </View>
                </View>
            );
        default:
            return (
                <Text>ERROR</Text>
            );
    }
}

export default BingoActivity;

function BingoSwitch(props){
    const duoColors = props.duoColors;

    return(
        <TouchableOpacity
            style={[
                styles.bingoSwitchContainer,
                {
                    backgroundColor: props.answers[props.id]
                        ? duoColors.stepNotCompletedIconBackground
                        : duoColors.primaryButtonDisabled,
                    borderColor: props.answers[props.id]
                        ? duoColors.stepNotCompletedIconBorder
                        : duoColors.primaryButtonDisabled,
                    borderWidth: 2,
                    borderBottomWidth: 8
                }
            ]}
            onPress={() => props.setAnswers(answers => {
                const myAns = [...answers];
                myAns[props.id] = !answers[props.id];
                return myAns;
            })}
        >
            <View style={{flex: 1}}>
                <Text
                    style={[
                        styles.bingoSwitchText,
                        {
                            color: props.answers[props.id]
                                ? duoColors.stepNotCompletedIconCheckmark
                                : duoColors.primaryButtonDisabledText
                        }
                    ]}
                    allowFontScaling={true}
                >
                    {props.testo}
                </Text>
            </View>
            <View style={{marginLeft: 10, marginTop: 2}}>
                {props.answers[props.id] ? (
                    <FontAwesome6 name='square-check' color={duoColors.stepNotCompletedIconCheckmark} size={30} />
                ) : (
                    <FontAwesome6 name='square' color={duoColors.primaryButtonDisabledText} size={30} />
                )}
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        paddingHorizontal: 15,
        paddingTop: 10,
        paddingBottom: 15
    },
    bingoView: {
        flex: 1
    },
    bingoScrollView: {
        flexGrow: 1,
        padding: 10,
        alignItems: "center"
    },
    bingoTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        textAlign: 'center',
        marginVertical: 10,
        marginHorizontal: 10
    },
    bingoSpieg: {
        fontSize: 16,
        textAlign: 'center',
        marginVertical: 5,
        marginHorizontal: 10,
        lineHeight: 22
    },
    bingoSwitchContainer: {
        padding: 15,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginVertical: 8,
        width: '95%'
    },
    bingoSwitchText: {
        fontSize: 18,
        textAlign: 'left',
        flex: 1,
        lineHeight: 24
    },
    buttonContainer: {
        padding: 10,
        width: '100%'
    },
    messageContainer: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    messageText: {
        textAlign: 'center',
        fontSize: 24,
        fontWeight: 'bold'
    }
});
