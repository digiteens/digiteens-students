import { useState, useEffect } from "react";
import { Text, View, Vibration, StyleSheet } from "react-native";
import { Audio } from 'expo-av';
import StoryGameCard from './StoryGameCard';
import StoryGameCardQuestion from "./storyGameCardQuestion";
import IntroTextCard from "./IntroTextCard";
import { postActivityResult, publishMessage, assignBadge } from "@/firebase/firebaseConfig";
import { useRouter } from "expo-router";
import { useSession } from "@/context/ctx";
import { SafeAreaView } from "react-native-safe-area-context";

const dayjs = require('dayjs');

export default function StoryGameActivity(props) {
    const myColors = props.myColors;
    const introText = props.activity.introText;
    const numQuestions = props.activity.numQuestions;
    const activityObj = props.activity.stages;

    const { soundOn, user, setUser, classe } = useSession();

    const [step, setStep] = useState(0);
    const [view, setView] = useState('intro');
    const [next, setNext] = useState(0);
    const [msg, setMsg] = useState('');
    const [msgImg, setMsgImg] = useState('');
    const [sound, setSound] = useState();
    const [score, setScore] = useState(0);

    const router = useRouter();

    const answering = (msg, msgImg, msgSound, msgVibr, next, myScore) => {
        setScore(score => score + myScore);
        if (msg) {
            setMsg(msg);
            setMsgImg(msgImg);
            if (msgSound)
                playSound(msgSound);
            if (msgVibr)
                Vibration.vibrate(1000);
        }
        else
            setMsg('');
        setNext(next);
        setView('message');
    }

    const nextQuestion = () => {
        if (activityObj[next].sound)
            playSound(activityObj[next].sound);
        if (activityObj[next].vibr)
            Vibration.vibrate(1000);

        setView('question');
        setStep(next);

        if (next == numQuestions)
            setView('final');
    }

    const showAnswers = () => {
        setView('answers');
    }

    const saveResult = async () => {
        const newScore = Math.round((score + 10) * 2 / 3 * 100) / 100;
        try {
            await postActivityResult(user.id, "programmate/" + classe.programmate + '/' + props.activity.id, { message: activityObj[step].result, punteggio: newScore, obtainedCurrency: activityObj[step].punti, answers: ["test"] }, activityObj[step].punti);
            setUser(u => {
                const newU = { ...u };
                newU['punti'] += activityObj[step].punti;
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
            if (activityObj[step].badgeOttenibili && activityObj[step].badgeOttenibili.length > 0) {
                for (const b of activityObj[step].badgeOttenibili) {
                    if (!user.badgeottenuti || !user.badgeottenuti.includes(b)) {
                        await assignBadge(user.id, b);
                    }
                }
                setUser(user => ({
                    ...user,
                    badgeottenuti: [
                        ...(user.badgeottenuti || []),
                        ...activityObj[step].badgeOttenibili
                    ].filter((b, i, a) => a.indexOf(b) === i)
                }));
            }
            if (newScore == 10) {
                await assignBadge(user.id, 'b6');
                setUser(user => {
                    const myU = user;
                    if (myU.badgeottenuti && myU.badgeottenuti != []) {
                        myU.badgeottenuti = [...myU.badgeottenuti, 'b6'];
                    }
                    else {
                        myU.badgeottenuti = ['b6'];
                    }
                    return myU;
                });
            }
            await publishMessage(classe.id, {
                timestamp: dayjs().format("YYYY/MM/DD HH:mm"),
                message: "risultati",
            });

            setStep(0);
            setView('intro');
            setScore(0);
        }
        catch (error) {
            console.error("Error saving data: ", error)
        }
        finally {
            router.replace({ pathname: 'activityScreens/results', params: { resultPath: 'programmate/' + classe.programmate + '/' + props.activity.id + '/risultati', attivita: JSON.stringify(props.activity) } });
        }
    }

    async function playSound(soundURI) {
        if (soundOn) {
            try {
                const { sound: newSound } = await Audio.Sound.createAsync({ uri: soundURI });
                setSound(newSound);
                await newSound.playAsync();
            } catch (e) {
                console.error('Errore riproduzione audio:', e);
            }
        }
    }

    useEffect(() => {
        return sound
            ? () => {
                sound.unloadAsync();
            }
            : undefined;
    }, [sound]);

    switch (view) {
        case 'intro':
            return (
                <IntroTextCard action={() => {
                    if (activityObj[0].sound)
                        playSound(activityObj[0].sound);
                    if (activityObj[0].vibr)
                        Vibration.vibrate(1000);
                    setView('question');
                }} myColors={myColors} text={introText} />
            );
        case 'question':
            return (
                <StoryGameCard img={activityObj[step].img} text={activityObj[step].question} action={showAnswers} />
            );
        case 'answers':
            return (
                <View style={{ backgroundColor: myColors.background, ...styles.storyGameCardsContainer, paddingBottom: 200 }}>
                    <Text style={{ color: myColors.onPrimary, ...styles.storyGameQuestionText }}>Cosa scegli di fare?</Text>
                    {activityObj[step].answers.map(a =>
                        <StoryGameCardQuestion key={a.id} img={a.img} text={a.text} action={answering} msg={a.msg} msgImg={a.msgimg} msgSound={a.msgsound} msgVibr={a.msgvibr} score={a.score} next={a.next} />)
                    }
                </View>
            );
        case 'message':
            if (!msg)
                nextQuestion();
            return (
                <StoryGameCard img={msgImg} text={msg} action={nextQuestion} />
            );
        case 'final':
            if (score > activityObj[step].maxscore) {
                return (<Text>ERROR</Text>);
            }
            else if (score < activityObj[step].minscore) {
                setStep(step => ++step);
            }
            return (
                <StoryGameCard action={saveResult} smallText={true} img={activityObj[step].img} text={activityObj[step].result + '\n\n' + activityObj[step].description + '\n\n' + activityObj[step].suggestion} />
            );
    }
}

const styles = StyleSheet.create({
    storyGameCardsContainer: {
        flex: 1
    },
    storyGameQuestionText: {
        fontSize: 30,
        textAlign: 'center',
        margin: 10
    }
});
