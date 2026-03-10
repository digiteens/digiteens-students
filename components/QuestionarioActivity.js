import { useEffect, useState } from "react";
import { Text } from "react-native";
import QuestionCard from './QuestionCard';
import IntroTextCard from './IntroTextCard';
import ResultCard from './ResultCard';

import { postActivityResult, assignBadge, publishMessage } from "@/firebase/firebaseConfig";
import { useRouter } from "expo-router";
import { useSession } from "@/context/ctx";

const dayjs = require('dayjs');

export default function QuestionarioActivity(props){
    const {user, setUser, classe, setReload} = useSession();
    const myColors = props.myColors;
    const introText = props.activity.introText;
    const numQuestions = props.activity.numQuestions -1;
    const activityObj = props.activity.domande;
    const router = useRouter();

    const [step, setStep] = useState(0);
    const [view, setView] = useState('intro');
    const [score, setScore] = useState(0);
    const [answers, setAnswers] = useState({});

    useEffect(() => {
        setStep(0);
        setView('intro');
        setScore(0);
    }, []);

    const nextQuestion = (myScore = 0) => {
        setScore(score => score+myScore);
        setStep(step => step+1);

        if(step == numQuestions)
            setView('final');
    }

    const saveResult = async () => {
        try{
            await postActivityResult(user.id, "programmate/" + classe.programmate + '/' + props.activity.id, {answers: answers, punteggio: score, obtainedCurrency: activityObj[step].punti, message: activityObj[step].message}, activityObj[step].punti);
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
            if(activityObj[step].badgeOttenibili && activityObj[step].badgeOttenibili.length > 0){
                activityObj[step].badgeOttenibili.forEach(async b => {
                    if(user.badgeottenuti && !user.badgeottenuti.includes(b))
                        await assignBadge(user.id, b);
                });
                setUser(user => {
                    const myU = user;
                    myU.badgeottenuti = [...myU.badgeottenuti, ...activityObj[step].badgeOttenibili];
                    myU.badgeottenuti = myU.badgeottenuti.filter((b, i, a) => a.indexOf(b) === i);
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
            setReload(true);
            router.replace({ pathname: '/activityScreens/results', params: { resultPath: 'programmate/' + classe.programmate + '/' + props.activity.id + '/risultati', attivita: JSON.stringify(props.activity) } });
        }
        catch(error){
            console.error("Error saving data:", error)
        }
    }

    switch(view){
        case 'intro':
            return (
                <IntroTextCard action={() => setView('question')} myColors={myColors} text={introText} />
            );
        case 'question':
            return (
                <QuestionCard question={{...activityObj[step], id: step, numQuestions:numQuestions}} myColors={myColors} action={nextQuestion} answers={answers} setAnswers={setAnswers} />
            );
        case 'final':
            if(score > activityObj[step].maxscore){
                return (<Text>ERROR</Text>);
            }
            else if(score < activityObj[step].minscore){
                setStep(step => ++step);
            }
            return (
                <ResultCard action={saveResult} message={activityObj[step].message} punti={activityObj[step].punti} myColors={myColors} />
            );
        default:
            break;
    }
}
