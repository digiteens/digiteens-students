import { StyleSheet, Text, View, ImageBackground } from 'react-native';
import { useState, useEffect } from 'react';
import { postActivityResult, assignBadge, publishMessage, getStudentActivityAnswers } from '@/firebase/firebaseConfig';
import QuestionCard from './QuestionCard';
import IntroTextCard from './IntroTextCard';
import ResultCard from './ResultCard';
import { useSession } from '@/context/ctx';
import { ColorsDuo } from '@/constants/Colors';
import { useStyles } from '@/constants/Styles';
const dayjs = require('dayjs');
import { SafeAreaView } from 'react-native-safe-area-context';

const ImmagineBG = require('@/assets/images/ImmagineBG.png');

function RiflessioneActivity(props){
    const {user, setUser, classe, setReload, mode} = useSession();
    const myColors = props.myColors;
    const duoColors = mode == false ? ColorsDuo.light : ColorsDuo.dark;
    const duoStyles = useStyles();
    const introText = props.activity.introText;
    const numQuestions = props.activity.numQuestions;
    const activityObj = props.activity.domande;

    const [step, setStep] = useState(0);
    const [view, setView] = useState('intro');
    const [answers, setAnswers] = useState({});
    const [todayAnswers, setTodayAnswers] = useState({});
    const [prevCurrency, setPrevCurrency] = useState(0);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setStep(0);
        setView('intro');
    }, []);

    useEffect(() => {
        const getMyResults = async () => {
            const myResult = await getStudentActivityAnswers(user.id, "programmate/" + classe.programmate + '/' + props.activity.id);
            if(myResult !== 'no data'){
                setAnswers(myResult);
                setPrevCurrency(15);
                if(myResult[dayjs().format('YYYY-MM-DD')] !== undefined){
                    setView('domani');
                }
            }
        }
        setLoading(true);
        getMyResults();
        setLoading(false);
    }, []);

    const nextQuestion = () => {
        setStep(step => step+1);

        if(step == numQuestions - 1){
            setView('final');
        }
    }

    const saveResult = async () => {
        const finalResults = {...answers};
        finalResults[dayjs().format('YYYY-MM-DD')] = todayAnswers;
        try{
            await postActivityResult(user.id, "programmate/" + classe.programmate + '/' + props.activity.id, {answers: finalResults, punteggio: 0, obtainedCurrency: activityObj[step].punti, message: activityObj[step].message}, activityObj[step].punti);
            if(prevCurrency === 0){
                setUser(u => {
                    const newU = {...u};
                    newU['punti'] += activityObj[step].punti;
                    return newU;
                });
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
                if((user.badgeottenuti && !user.badgeottenuti.includes('b2')) || !user.badgeottenuti){
                    await assignBadge(user.id, 'b2');
                    setUser(user => {
                        const myU = user;
                        if(myU.badgeottenuti && myU.badgeottenuti != []){
                            myU.badgeottenuti = [...myU.badgeottenuti, 'b2'];
                        }
                        else{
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
            setStep(0);
            setView('domani');
        }
        catch(error){
            console.error("Error saving data:", error)
        }
        finally{
            setReload(true);
        }
    }

    switch(view){
        case 'intro':
            return (
                <IntroTextCard action={() => setView('question')} myColors={myColors} text={introText} />
            );
        case 'question':
            return (
                <QuestionCard question={{...activityObj[step], id: step, numQuestions: numQuestions}} myColors={myColors} action={nextQuestion} answers={answers} setAnswers={setTodayAnswers} />
            );
        case 'final':
            return (
                <ResultCard action={saveResult} message={activityObj[step].message} punti={activityObj[step].punti} myColors={myColors} hideCurrency={true} />
            );
        case 'domani':
            return(
            <ImageBackground
                source={ImmagineBG}
                style={{ flex: 1 }}
                imageStyle={{ opacity: 0.11, resizeMode: 'cover' }}
            >
                <SafeAreaView style={[duoStyles.container, { backgroundColor: 'transparent' }]}>
                    <View style={styles.tornaDomaniContainer}>
                        <Text style={[styles.tornaDomaniText, { color: duoColors.text }]}>
                            Hai già risposto alle domande per oggi, torna domani per rispondere di nuovo!
                        </Text>
                    </View>
                </SafeAreaView>
            </ImageBackground>);
        default:
            break;
    }
}

export default RiflessioneActivity;

const styles = StyleSheet.create({
    tornaDomaniContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20
    },
    tornaDomaniText: {
        textAlign: 'center',
        fontSize: 24,
        fontWeight: 'bold',
        lineHeight: 32
    }
})
