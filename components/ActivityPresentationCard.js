import { View, Text, TouchableOpacity, Alert, StyleSheet, Dimensions, ScrollView } from "react-native";

import { ButtonDuo, ButtonTypeDuo } from "@/components/uiElements/ButtonDuo";
import { useState, useRef } from "react";

import { useRouter } from "expo-router";

import Popover from 'react-native-popover-view';
import { useSession } from "@/context/ctx";
import { CircularButtonDuo } from "./uiElements/ButtonDuo";

require('datejs');

const screenWidth = Dimensions.get('window').width;

const ActivityIcon = ({ title, state, onPress, ref }) => {
    let type = state === 'in corso' ? ButtonTypeDuo.STEP_NOT_COMPLETED : state === 'chiusa' ? ButtonTypeDuo.STEP_COMPLETED : ButtonTypeDuo.STEP_NOT_STARTED;
    switch (title) {
        case 'quiz':
            return <CircularButtonDuo onPress={onPress} name="marker" type={type} ref={ref} />;
        case 'questionario':
            return <CircularButtonDuo onPress={onPress} name="clipboard-question" type={type} ref={ref} />;
        case 'autovalutazione':
            return <CircularButtonDuo onPress={onPress} name="eye" type={type} ref={ref} />;
        case 'storytelling':
            return <CircularButtonDuo onPress={onPress} name="comment" type={type} ref={ref} />;
        case 'bingo':
            return <CircularButtonDuo onPress={onPress} name="list-check" type={type} ref={ref} />;
        case 'riflessionegiornaliera':
            return <CircularButtonDuo onPress={onPress} name="lightbulb" type={type} ref={ref} />;
        case 'forest':
            return <CircularButtonDuo onPress={onPress} name="tree" type={type} ref={ref} />;
        default:
            return <CircularButtonDuo onPress={onPress} name="shrimp" type={type} ref={ref} />;
    }
}




function ActivityPresentationCard(props) {
    const myColors = props.myColors;
    const router = useRouter();
    const { user, classe } = useSession();
    const [previewVisible, setPreviewVisible] = useState(false);
    const activityButtonRef = useRef();




    const activityAction = () => {
        setPreviewVisible(false);

        // controllo che gli studenti possano affrontare l'attività
        const now = Date.parse(new Date().toString());
        if (!props.activity.attivazione || now.compareTo(Date.parse(props.activity.attivazione)) < 0) {
            return (Alert.alert('Attività non disponibile', 'Attendi che l\'attività venga avviata dal docente.'));
        }

        // se l'attività è già conclusa o se è aperta ma l'utente ha già completato l'attività si naviga ai risultati
        if ((props.activity.chiusura && now.compareTo(Date.parse(props.activity.chiusura)) > 0) || (props.title !== 'bingo' && props.title !== 'riflessionegiornaliera' && props.title !== 'forest' && props.activity.risultati && Object.values(props.activity.risultati).some(r => r.user === user.id))) {
            router.push({ pathname: '/activityScreens/results', params: { resultPath: 'programmate/' + classe.programmate + '/' + props.activity.id + '/risultati', attivita: JSON.stringify(props.activity) } });
            return;
        }
        router.push({ pathname: '/activityScreens/activity', params: { activity: JSON.stringify(props.activity) } });
    }

    return (
        <View>
            <ActivityIcon title={props.title} state={props.state} onPress={() => setPreviewVisible(true)} ref={activityButtonRef} />
            <Popover
                isVisible={previewVisible}
                from={activityButtonRef}
                onRequestClose={() => setPreviewVisible(false)}
                placement='auto'
                animationConfig={{ duration: 120 }}
                popoverStyle={{
                    maxWidth: screenWidth * 0.9,
                    maxHeight: 400,
                    alignSelf: 'center',
                    borderRadius: 16,
                    overflow: 'hidden',
                }}
                displayArea={{
                    x: 0,
                    y: 0,
                    width: screenWidth,
                    height: Dimensions.get('window').height
                }}
            >
                <View style={{ backgroundColor: myColors.background, ...styles.activityPopoverContainer, maxWidth: screenWidth * 0.9, alignSelf: 'center', padding: 0, margin: 0 }}>
                    <ScrollView style={{ maxHeight: 320, padding: 0, margin: 0 }} contentContainerStyle={{ padding: 10 }} showsVerticalScrollIndicator={true}>
                        <Text
                            style={{ color: myColors.onPrimary, ...styles.activityPopoverTitle, textAlign: 'center' }}
                            allowFontScaling={true}
                        >
                            {props.activity.nome}
                        </Text>
                        <Text
                            style={{ color: myColors.onPrimary, ...styles.activityPopoverDescription, textAlign: 'center', flexShrink: 1, flexWrap: 'wrap' }}
                            allowFontScaling={true}
                        >
                            {props.activity.isCompetitive ? props.activity.descrizioneStudentiComp : props.activity.descrizioneStudentiCoop ? props.activity.descrizioneStudentiCoop : props.activity.descrizioneStudentiComp}
                        </Text>
                        {props.state === "chiusa" &&
                            <ButtonDuo
                                onPress={() => activityAction()}
                                title="Risultati"
                                type={ButtonTypeDuo.PRIMARY}
                            />
                        }
                        {props.state === "in corso" &&
                            <ButtonDuo
                                onPress={() => activityAction()}
                                title={props.activity.risultati && props.activity.risultati.some(r => r.user === user.id) && props.title !== 'bingo' && props.title !== 'riflessionegiornaliera' && props.title !== 'forest' ? "Risultati" : "Vai"}
                                type={ButtonTypeDuo.PRIMARY}
                            />
                        }
                        {props.state === "in programma" && <Text style={{ color: myColors.tertiary, ...styles.activityPopoverActionText }}>Attendi che l'attività venga avviata dal docente.</Text>}
                    </ScrollView>
                    <View style={{ height: 8, backgroundColor: myColors.background }} />
                </View>
            </Popover>
        </View>
    );
}

export default ActivityPresentationCard;

const styles = StyleSheet.create({
    activtyCardContainer: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: screenWidth * 0.9
    },
    activityCardIconContainer: {
        borderRadius: 120,
        borderWidth: 2,
        padding: 10,
        margin: 10,
        width: screenWidth * 0.25,
        height: screenWidth * 0.25,
        justifyContent: 'center',
        alignItems: 'center'
    },
    activityCardText: {
        width: screenWidth * 0.5,
        fontSize: 15
    },
    activityCompleted: {
        fontSize: 10
    },
    activityPopoverContainer: {
        padding: 0,
        margin: 0
    },
    activityPopoverTitle: {
        fontWeight: 500,
        fontSize: 20,
        textAlign: 'center',
        margin: 0,
        paddingVertical: 4,
        paddingHorizontal: 6
    },
    activityPopoverDescription: {
        fontSize: 15,
        textAlign: 'center',
        margin: 0,
        paddingVertical: 3,
        paddingHorizontal: 6
    },
    activityPopoverActionButton: {
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 10,
        paddingVertical: 5,
        margin: 10,
        alignSelf: 'center'
    },
    activityPopoverActionText: {
        fontSize: 15,
        textAlign: 'center'
    }
});
