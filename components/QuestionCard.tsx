import { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, Keyboard, TouchableWithoutFeedback, useColorScheme } from 'react-native';
import QuestionComponent from './uiElements/questionComponent';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStyles } from '@/constants/Styles';
import { ButtonDuo, ButtonTypeDuo } from './uiElements/ButtonDuo';
import Tracker from './uiElements/tracker';
import { ColorsDuo } from '@/constants/Colors';

function QuestionCard(props: any) {
    switch (props.question.tipo) {
        case "scala":
        case "chiusa":
            return (
                <ChiusaQuestion text={props.question.testo} id={props.question.id} numQuestions={props.question.numQuestions} options={props.question.opzioni} action={props.action} myColors={props.myColors} setAnswers={props.setAnswers} />
            );
        case "aperta":
        case "brainstorming":
            return (
                <ApertaQuestion text={props.question.testo} id={props.question.id} numQuestions={props.question.numQuestions} action={props.action} myColors={props.myColors} setAnswers={props.setAnswers} />
            );
        default:
            console.log("Domanda di tipo: " + props.question.tipo);
            return (<Text>ERROR</Text>);
    }
}

export default QuestionCard;

function ApertaQuestion(props: any) {
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState(false);
    const myColors = props.myColors;
    const duoStyles = useStyles();
    console.log('Rendering ApertaQuestion with props:', props);



    function submitAnswer() {
        if (answer === '') {
            setError(true);
        }
        else {
            setError(false);
            props.setAnswers((answers: any) => ({ ...answers, ['q' + (props.id + 1)]: { message: answer } }));
            props.action(answer);
            setAnswer('');
        }
    }

    return (
        <View style={[duoStyles.container, { paddingBottom: 30 }]}>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                <View style={{ flex: 1 }}>
                    <Tracker totalSteps={props.numQuestions} currentStep={props.id} />
                    <QuestionComponent question={props.text} />

                    <View style={styles.answersContainer}>
                        <TextInput
                            returnKeyType="done"
                            onKeyPress={(e) => {
                                if (e.nativeEvent.key === 'Enter') {
                                    Keyboard.dismiss();
                                }
                            }}
                            style={[styles.textInput, error && { borderColor: 'red', borderWidth: 2 }]}
                            placeholderTextColor={myColors.onPrimary}
                            onChangeText={(text) => setAnswer(text)}
                            value={answer}
                            multiline={true}
                            numberOfLines={3}
                        />
                        {error && <Text style={styles.errorInput}>Inserisci una risposta prima di passare avanti!</Text>}

                    </View>

                    <View style={{ paddingBottom: 20 }}>
                        {props.id < props.numQuestions - 1 ? (
                            <ButtonDuo onPress={submitAnswer} title="Avanti" type={ButtonTypeDuo.PRIMARY} />
                        ) : (
                            <ButtonDuo onPress={submitAnswer} title="Termina" type={ButtonTypeDuo.PRIMARY} />
                        )}
                    </View>
                </View>
            </TouchableWithoutFeedback>
        </View>
    );
}

function ChiusaQuestion(props: any) {
    const duoStyles = useStyles();
    const isDarkMode = useColorScheme() === 'dark';
    const duoColors = isDarkMode ? ColorsDuo.dark : ColorsDuo.light;
    const [selectedAnswer, setSelectedAnswer] = useState<{ text: string; score?: number } | null>(null);

    const handleAnswerSelect = (text: string, score?: number) => {
        setSelectedAnswer({ text, score });
        props.setAnswers((answers: any) => ({ ...answers, ['q' + (props.id + 1)]: { message: text } }));
    };

    const handleNext = () => {
        if (selectedAnswer) {
            props.action(selectedAnswer.score ? selectedAnswer.score : 0);
            setSelectedAnswer(null);
        }
    };

    return (
        <View style={duoStyles.container}>
            <QuestionComponent question={props.text} />
            <View style={styles.answersContainer}>
                {props.options.map((o: any, i: number) => (
                    <AnswerOption
                        key={i}
                        text={o.testo}
                        score={o.score}
                        action={handleAnswerSelect}
                        duoColors={duoColors}
                        answerId={props.id}
                        setAnswers={props.setAnswers}
                        isSelected={selectedAnswer?.text === o.testo}
                    />
                ))}
            </View>
            {selectedAnswer && (
                <View style={{ width: '100%', paddingHorizontal: 10, paddingBottom: 20 }}>
                    {props.id < props.numQuestions - 1 ? (
                        <ButtonDuo onPress={handleNext} title="Avanti" type={ButtonTypeDuo.PRIMARY} />
                    ) : (
                        <ButtonDuo onPress={handleNext} title="Termina" type={ButtonTypeDuo.PRIMARY} />
                    )}
                </View>
            )}
        </View>
    );
}

function AnswerOption(props: any) {
    const duoColors = props.duoColors;

    return (
        <TouchableOpacity
            style={{
                backgroundColor: props.isSelected ? duoColors.stepNotCompletedIconBackgroundGreen : duoColors.stepNotCompletedIconBackground,
                ...styles.answerOptionContainer
            }}
            onPress={() => {
                props.action(props.text, props.score);
            }}
        >
            <Text style={{ color: props.isSelected ? duoColors.stepNotCompletedIconCheckmarkGreen : duoColors.stepNotCompletedIconCheckmark, ...styles.answerOptionText }} allowFontScaling={true} adjustsFontSizeToFit={true}>{props.text}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    answersContainer: {
        flex: 1,
        width: '100%',
        justifyContent: 'flex-start',
        alignItems: 'center',
    },
    answerOptionContainer: {
        width: '90%',
        padding: 10,
        margin: 10,
        borderRadius: 5
    },
    answerOptionText: {
        fontSize: 20,
        textAlign: 'center'
    },
    answerTextInput: {
        width: '90%',
        margin: 12,
        borderWidth: 1,
        borderRadius: 5,
        padding: 10
    },
    textInput: {
        backgroundColor: '#cd82ff11',
        borderColor: '#a668cc41',
        color: 'black',
        width: '90%',
        margin: 12,
        borderWidth: 1,
        borderRadius: 5,
        padding: 10,
        minHeight: 80,
        textAlignVertical: 'top'
    },
    errorInput: {
        fontSize: 10,
        marginBottom: 5,
        color: 'red'
    }
});
