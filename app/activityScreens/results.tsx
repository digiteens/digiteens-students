import React, { useEffect, useState } from "react";
import { ActivityIndicator, View, Text, ScrollView, Dimensions, TouchableOpacity, StyleSheet, Image, Modal } from "react-native";
import WordCloud from "rn-wordcloud";
import { ColorsDuo } from '@/constants/Colors';
import { getActivityResults, listenToMessages, getStudentiClasse } from "@/firebase/firebaseConfig";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useSession } from "@/context/ctx";
import { SafeAreaView } from "react-native-safe-area-context";
import TeoriaPillola from "../../components/TeoriaPillola";
import SegmentedControl from "@react-native-segmented-control/segmented-control";
import { useStyles } from "@/constants/Styles";
import { ButtonDuo, ButtonTypeDuo, CircularButtonDuoMini } from "@/components/uiElements/ButtonDuo";
import { Platform } from "react-native";
const screenWidth = Dimensions.get('window').width;
const iconSize = 25;

export default function ResultsScreen() {
    const params = useLocalSearchParams();
    const stylesDuo = useStyles();
    const [selectedView, setSelectedView] = useState(0);

    if (!params.resultPath || !params.attivita)
        throw "Nessun risultato qui";

    const resultPath = params.resultPath ? params.resultPath : 'no path';
    const attivita = params.attivita ? JSON.parse(params.attivita) : 'no attivita';

    const { user, classe, mode } = useSession();

    const [risultati, setRisultati] = useState([]);
    const [risultatiStudente, setRisultatiStudente] = useState([]);
    const [numStudenti, setNumStudenti] = useState(0);
    const [message, setMessage] = useState('');
    const [lista, setLista] = useState(classe.id); // Lista selezionata
    const [messages, setMessages] = useState([]); // Messaggi ricevuti
    const [reload, setReload] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saniStudente, setSaniStudente] = useState(0);
    const [saniClasse, setSaniClasse] = useState(0);
    const [danneggiatiStudente, setDanneggiatiStudente] = useState(0);
    const [danneggiatiClasse, setDanneggiatiClasse] = useState(0);
    const [showMoreInfo, setShowMoreInfo] = useState(false);

    const duoColors = ColorsDuo.light;

    useEffect(() => {
        if (!lista) return;

        // Ascolta i messaggi della lista selezionata
        const unsubscribe = listenToMessages(lista, setMessages);

        // Cleanup quando si cambia lista o si esce dalla pagina
        return () => unsubscribe && unsubscribe();
    }, [lista]);

    useEffect(() => {
        setReload(reload => !reload);
    }, [messages]);

    useEffect(() => {
        const getClasse = async (classeId) => {
            setLoading(true);
            try {
                const myStudenti = await getStudentiClasse(classeId);
                setNumStudenti(myStudenti.length);
            }
            catch (e) {
                console.error("Error fetching data: ", e);
            }
            finally {
                setLoading(false);
            }
        }
        getClasse(classe.id);
    }, [classe])

    useFocusEffect(React.useCallback(() => {
        // Reset risultati e risultatiStudente quando cambia attività o path
        setRisultati([]);
        // Imposta tipo coerente per risultatiStudente
        if (attivita.tipo === 'storytelling') {
            setRisultatiStudente(0);
        } else if (attivita.tipo === 'forest') {
            setRisultatiStudente([]);
        } else {
            setRisultatiStudente({});
        }
        const getRisultati = async () => {
            try {
                const myResults = await getActivityResults(resultPath);
                // Trasformo i risultati divisi per studente in risultati divisi per domanda, contemporaneamente mi salvo i risultati dello studente loggato
                if (attivita.tipo !== 'storytelling' && attivita.tipo !== 'forest') {
                    setRisultati(myResults.reduce((risQ: any, risS: any) => {
                        if (risS.user === user.id) {
                            setRisultatiStudente(risS.answers || {});
                            if (risS.message) {
                                setMessage(risS.message);
                            }
                        }
                        for (let [q, a] of Object.entries(risS.answers)) {
                            if (risQ[q]) {
                                if (a && a.message) {
                                    risQ[q].push(a.message);
                                }
                                else {
                                    risQ[q].push(a);
                                }
                            }
                            else {
                                if (a && a.message) {
                                    risQ[q] = [a.message];
                                }
                                else {
                                    risQ[q] = [a];
                                }
                            }
                        }
                        return risQ;
                    }, {}));
                }
                else if (attivita.tipo === 'storytelling') {
                    setRisultati(myResults.reduce((risQ: any[], risS: any) => {
                        if (risS.user === user.id) {
                            setRisultatiStudente(typeof risS.punteggio === 'number' ? risS.punteggio : 0);
                            if (risS.message) {
                                setMessage(risS.message);
                            }
                        }
                        if (Array.isArray(risQ)) {
                            risQ.push(risS.punteggio);
                        }
                        else {
                            risQ = [risS.punteggio];
                        }
                        return risQ;
                    }, []));
                }
                else {
                    let totSani = 0;
                    let totDanneggiati = 0;
                    let studenteSani = 0;
                    let studenteDanneggiati = 0;
                    const allTrees = myResults.reduce((risQ: any[], risS: any) => {
                        let a = 0, b = 0;
                        if (risS.foresta) {
                            risS.foresta?.forEach((albero: any) => {
                                if (albero.tipoAlbero === 'sano') {
                                    a++;
                                } else {
                                    b++;
                                }
                            });
                        }
                        totSani += a;
                        totDanneggiati += b;
                        if (risS.user === user.id) {
                            setRisultatiStudente(Array.isArray(risS.foresta) ? risS.foresta : []);
                            studenteSani = a;
                            studenteDanneggiati = b;
                        }
                        if (risS.foresta) {
                            if (Array.isArray(risQ)) {
                                risQ.push(...risS.foresta);
                            } else {
                                risQ = [...risS.foresta];
                            }
                        }
                        return risQ;
                    }, []);
                    setRisultati(allTrees);
                    setSaniClasse(totSani);
                    setDanneggiatiClasse(totDanneggiati);
                    setSaniStudente(studenteSani);
                    setDanneggiatiStudente(studenteDanneggiati);
                }
            }
            catch (error) {
                console.log("Errore nel recuperare i risultati dell'attività: ", error);
            }
        }
        setLoading(true);
        getRisultati();
        setMessage('');
        setLoading(false);
    }, [resultPath, attivita.tipo, reload]));

    // Controllo di tipo su risultatiStudente per evitare errori di render
    if (
        (attivita.tipo === 'storytelling' && typeof risultatiStudente !== 'number') ||
        (attivita.tipo === 'forest' && !Array.isArray(risultatiStudente)) ||
        (attivita.tipo === 'bingo' && !Array.isArray(risultatiStudente)) ||
        (attivita.tipo !== 'storytelling' && attivita.tipo !== 'forest' && attivita.tipo !== 'bingo' && (typeof risultatiStudente !== 'object' || Array.isArray(risultatiStudente)))
    ) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: duoColors.background }}>
                <ActivityIndicator size="large" color={duoColors.text} />
            </SafeAreaView>
        );
    }
    // Se non ci sono risultati da mostrare e non è in loading, mostra messaggio
    const noResults = (
        (!loading) && (
            (Array.isArray(risultati) && risultati.length === 0) ||
            (typeof risultati === 'object' && !Array.isArray(risultati) && Object.keys(risultati).length === 0)
        )
    );
    if (noResults) {
        return (
            <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: duoColors.background, padding: 16 }}>
                <Text
                    style={{
                        color: duoColors.text,
                        fontSize: 18,
                        textAlign: 'center',
                        margin: 20,
                        flexWrap: 'wrap',
                        width: '90%',
                        alignSelf: 'center',
                    }}
                    allowFontScaling={true}
                    adjustsFontSizeToFit={true}
                    numberOfLines={0}
                >
                    Nessun risultato trovato per questa attività.
                </Text>
            </SafeAreaView>
        );
    }
    if (attivita && attivita.domande && attivita.domande.length && attivita.domande.length > 0 && attivita.tipo !== 'riflessionegiornaliera' && attivita.tipo !== 'forest') {
        return (
            <View style={{ flex: 1, backgroundColor: duoColors.background, paddingBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingBottom: 10 }}>
                    <Text style={{ color: duoColors.text, ...styles.risultatiTitolo }}>{attivita.nome}</Text>
                    {message && <CircularButtonDuoMini
                        name="question"
                        onPress={() => setShowMoreInfo(true)}
                        type={ButtonTypeDuo.STEP_NOT_COMPLETED}
                        style={{ width: 40, height: 40 }}
                        iconSize={18}
                    />
                    }
                </View>
                <SegmentedControl
                    values={['Risultati ', 'Info ']}
                    selectedIndex={selectedView}
                    onChange={event => setSelectedView(event.nativeEvent.selectedSegmentIndex)}
                    tintColor={Platform.OS != 'ios' ? stylesDuo.primaryButton.backgroundColor : undefined} // Colore del segmento selezionato
                    backgroundColor={Platform.OS === 'ios' ? 'transparent' : "#ccc"}
                    style={{ marginHorizontal: 10 }}
                    appearance={Platform.OS === 'ios' ? 'light' : 'default'}
                />
                <ScrollView>
                    {selectedView === 0 ? (
                        <View>
                            {attivita.tipo && attivita.tipo === 'bingo' && (attivita.isCompetitive ?
                                <Text style={{ color: duoColors.text, ...styles.resultMessage }}>{risultatiStudente && Array.isArray(risultatiStudente) ? risultatiStudente.some((a: any) => !a) ? 'Purtroppo non hai completato il bingo in tempo. Che peccato!' : 'Congratulazioni! Hai completato il bingo!' : 'loading...'}</Text>
                                : <Text style={{ color: duoColors.text, ...styles.resultMessage }}>{risultatiStudente && Array.isArray(risultatiStudente) ? risultatiStudente.some((a: any) => !a) ? 'Purtroppo non hai completato il bingo in tempo. Tutta la classe ha perso!' : 'Congratulazioni! Hai completato il bingo in tempo, ' + (risultati && typeof risultati === 'object' && Object.values(risultati).every((a: any) => a.length === numStudenti) && Object.values(risultati).every((a: any) => !a.some((a: any) => !a)) ? 'come anche tutti i tuoi compagni. Avete vinto!' : 'ma non tutti ci sono riusciti. La classe ha perso!') : 'loading...'}</Text>
                            )}
                            {attivita.domande.slice(0, attivita.numQuestions).map((a: any, i: number) => <RisultatiDomanda attivita={attivita.tipo === 'bingo' ? { ...a, tipo: 'bingo' } : a} duoColors={duoColors} risultati={risultati['q' + (i + 1)] ? risultati['q' + (i + 1)] : risultati[i]} risultatiStudente={risultatiStudente['q' + (i + 1)] ? risultatiStudente['q' + (i + 1)].message : risultatiStudente[i]} numStudenti={numStudenti} key={'q' + i} />)}
                        </View>
                    ) : (
                        <TeoriaPillola teoria={attivita.teoria} myColors={{ onPrimary: duoColors.text }} />
                    )}
                    <Modal
                        visible={showMoreInfo}
                        transparent={true}
                        animationType="fade"
                        onRequestClose={() => setShowMoreInfo(false)}
                    >
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
                            <View style={{ backgroundColor: duoColors.background, padding: 20, borderRadius: 10, maxWidth: '80%' }}>
                                <Text style={{ color: duoColors.text, fontSize: 16, marginBottom: 10 }}> {message} </Text>
                                <ButtonDuo
                                    title="Chiudi"
                                    onPress={() => setShowMoreInfo(false)}
                                    type={ButtonTypeDuo.PRIMARY}
                                />
                            </View>
                        </View>
                    </Modal>
                </ScrollView>
            </View>
        );
    }
    if (attivita && attivita.tipo === 'storytelling') {
        return (
            <View style={{ flex: 1, backgroundColor: duoColors.background }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: duoColors.text, ...styles.risultatiTitolo }}>{attivita.nome}</Text>
                </View>
                <ScrollView style={{ backgroundColor: duoColors.background }}>
                    <SegmentedControl
                        values={['Risultati ', 'Info ']}
                        selectedIndex={selectedView}
                        onChange={event => setSelectedView(event.nativeEvent.selectedSegmentIndex)}
                        tintColor={Platform.OS != 'ios' ? stylesDuo.primaryButton.backgroundColor : undefined} // Colore del segmento selezionato
                        backgroundColor={Platform.OS === 'ios' ? 'transparent' : "#ccc"}
                        style={{ marginHorizontal: 10 }}
                        appearance={Platform.OS === 'ios' ? 'light' : 'default'}
                    />
                    {selectedView === 0 ? (
                        <>
                            <Text style={{ color: duoColors.text, textAlign: "center", marginHorizontal: 10 }}> {message}</Text>

                            <RisultatiStorytelling attivita={attivita} risultati={risultati} risultatiStudente={risultatiStudente} duoColors={duoColors} />
                        </>
                    ) : (
                        <TeoriaPillola teoria={attivita.teoria} myColors={{ onPrimary: duoColors.text }} />
                    )}
                </ScrollView>
            </View>
        );
    }
    if (attivita && attivita.tipo === 'riflessionegiornaliera') {
        return (
            <View style={{ flex: 1, backgroundColor: duoColors.background }}>
                <SegmentedControl
                    values={['Risultati ', 'Teoria ']}
                    selectedIndex={selectedView}
                    onChange={event => setSelectedView(event.nativeEvent.selectedSegmentIndex)}
                    tintColor={Platform.OS != 'ios' ? stylesDuo.primaryButton.backgroundColor : undefined} // Colore del segmento selezionato
                    backgroundColor={Platform.OS === 'ios' ? 'transparent' : "#ccc"}
                    style={{ marginHorizontal: 10 }}
                    appearance={Platform.OS === 'ios' ? 'light' : 'default'}
                />

                {selectedView === 0 ? (
                    <ScrollView style={{ backgroundColor: duoColors.background }}>
                        <Text style={{ color: duoColors.text, ...styles.risultatiTitolo }}>{attivita.nome} - Risultati</Text>
                        {Object.entries(risultati).sort((a, b) => a[0] < b[0] ? -1 : 1).map(a => <RisultatiRiflessione key={a[0]} day={a[0]} attivita={attivita} risultatiStudente={risultatiStudente[a[0]]} duoColors={duoColors} />)}
                    </ScrollView>
                ) : (
                    <TeoriaPillola teoria={attivita.teoria} myColors={{ onPrimary: duoColors.text }} />
                )}
            </View>
        );
    }
    if (attivita && attivita.tipo === 'forest') {
        return (
            <View style={{ flex: 1, backgroundColor: duoColors.background }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: duoColors.text, ...styles.risultatiTitolo }}>{attivita.nome}</Text>
                </View>
                <SegmentedControl
                    values={['Risultati ', 'Info ']}
                    selectedIndex={selectedView}
                    onChange={event => setSelectedView(event.nativeEvent.selectedSegmentIndex)}
                    tintColor={Platform.OS != 'ios' ? stylesDuo.primaryButton.backgroundColor : undefined}
                    backgroundColor={Platform.OS === 'ios' ? 'transparent' : "#ccc"}
                    style={{ marginHorizontal: 10 }}
                    appearance={Platform.OS === 'ios' ? 'light' : 'default'}
                />
                <ScrollView style={{ backgroundColor: duoColors.background }}>
                    {selectedView === 0 ? (
                        <RisultatiForest
                            attivita={attivita}
                            risultati={risultati}
                            risultatiStudente={risultatiStudente}
                            saniStudente={saniStudente}
                            saniClasse={saniClasse}
                            danneggiatiStudente={danneggiatiStudente}
                            danneggiatiClasse={danneggiatiClasse}
                            numStudenti={numStudenti}
                            duoColors={duoColors}
                        />
                    ) : (
                        <TeoriaPillola teoria={attivita.teoria} myColors={{ onPrimary: duoColors.text }} />
                    )}
                </ScrollView>
            </View>
        );
    }

    return (<Text>ERRORE NEL NUMERO DI DOMANDE</Text>)
}

function RisultatiDomanda(props) {
    const duoColors = props.duoColors;
    const [open, setOpen] = useState(false);

    return (
        <View style={styles.resultCardContainer}>
            <ButtonDuo onPress={() => setOpen(o => !o)} title={props.attivita.testo} type={ButtonTypeDuo.PRIMARY} iconName={open ? "caret-up" : "caret-down"} />

            {open && props.attivita.tipo === 'brainstorming' && <RisultatiNuvola answers={props.risultati} studentAnswer={props.risultatiStudente} duoColors={duoColors} />}
            {open && props.attivita.tipo === 'scala' && <RisultatiScala answers={props.risultati} studentAnswer={props.risultatiStudente} duoColors={duoColors} />}
            {open && props.attivita.tipo === 'chiusa' && <RisultatiChiusa options={props.attivita.opzioni.map(o => o.testo)} correct={props.attivita.opzioni.indexOf(props.attivita.opzioni.find(o => o.score === 1))} answers={props.risultati} studentAnswer={props.risultatiStudente} duoColors={duoColors} />}
            {open && props.attivita.tipo === 'bingo' && <RisultatiBingo answers={props.risultati} studentAnswer={props.risultatiStudente} numStudenti={props.numStudenti} duoColors={duoColors} />}
        </View>
    );
}

function RisultatiNuvola(props) {
    const duoColors = props.duoColors;
    const stopWords = new Set(["il", "la", "lo", "i", "gli", "le", "e", "nel", "sul", "è", "un", "una", "con", "di", "a", "da", "in", "su", "per", "tra", "fra", "del", "della", "degli", "delle", "dello", "dei", "dal", "dalla", "dallo", "dai", "dalle", "dagli", "coi", "col", "nel", "nei", "nella", "nelle", "nello", "negli", "al", "ai", "alla", "alle", "agli", "allo", "sul", "sui", "sulla", "sulle", "sullo", "sugli", "che"]);

    const countWords = (texts) => {
        const wordMap = new Map();

        texts.forEach(text => {
            text.toLowerCase().split(/\W+/).forEach(word => {
                if (word && !stopWords.has(word)) {
                    wordMap.set(word, (wordMap.get(word) || 0) + 1);
                }
            });
        });

        return Array.from(wordMap.entries()).map(([word, value]) => ({ text: word, value: value }));
    };

    const wordData = countWords(props.answers);

    const handleWordClick = (a) => {
        console.log(a);
    }

    return (
        <View style={{ borderColor: duoColors.stepNotCompletedIconBorder, ...styles.resultCard, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ color: duoColors.text, ...styles.resultCardSubtitle }} allowFontScaling={true} adjustsFontSizeToFit={true}>Risposte della classe:</Text>
            <WordCloud
                options={{
                    words: wordData,
                    verticalEnabled: true,
                    minFont: 10,
                    maxFont: 30,
                    fontOffset: 1,
                    width: 0.75 * screenWidth,
                    height: 0.75 * screenWidth,
                    fontFamily: "Arial",
                }}
                onWordPress={handleWordClick}
            />
            <Text style={{ color: duoColors.text, ...styles.resultCardSubtitle }}>La tua risposta:</Text>
            {props.studentAnswer && props.studentAnswer.trim() !== ''
                ? <Text style={{ color: duoColors.text, ...styles.resultCardRispostaStudente }}>{props.studentAnswer}</Text>
                : <Text style={{ color: duoColors.text, ...styles.resultCardRispostaStudente }}>Non hai risposto a questa domanda di brainstorming.</Text>
            }
        </View>
    );
}

function RisultatiScala(props) {
    const duoColors = props.duoColors;

    const scale = [
        "Completamente in disaccordo",
        "In disaccordo",
        "Parzialmente in disaccordo",
        "Parzialmente d'accordo",
        "D'accordo",
        "Completamente d'accordo"
    ];

    // Inizializza un array di conteggi con lo stesso numero di elementi della scala
    let counts = new Array(scale.length).fill(0);

    // Conta le occorrenze
    props.answers.forEach(response => {
        let index = scale.indexOf(response);
        if (index !== -1) {
            counts[index]++;
        }
    });

    const data = scale.map((label, index) => ({ value: counts[index], label }));

    return (
        <View style={{ borderColor: duoColors.stepNotCompletedIconBorder, ...styles.resultCard }}>
            <Text style={{ color: duoColors.text, ...styles.resultCardSubtitle }} allowFontScaling={true} adjustsFontSizeToFit={true}>Risposte della classe:</Text>
            {data.map((d, i) => <View key={i} style={styles.resultScalaContainer}><Text style={{ color: duoColors.text, ...styles.resultScalaLabel }} allowFontScaling={true} adjustsFontSizeToFit={true}>{d.label}:</Text><Text style={{ color: duoColors.text, ...styles.resultScalaValue }} allowFontScaling={true} adjustsFontSizeToFit={true}>{d.value}</Text></View>)}
            <Text style={{ color: duoColors.text, ...styles.resultCardSubtitle }} allowFontScaling={true} adjustsFontSizeToFit={true}>La tua risposta:</Text>
            <Text style={{ color: duoColors.text, ...styles.resultScalaLabel }} allowFontScaling={true} adjustsFontSizeToFit={true}>{props.studentAnswer}</Text>
        </View>
    );
}

function RisultatiChiusa(props) {
    const duoColors = props.duoColors;

    const scale = props.options;

    // Inizializza un array di conteggi con lo stesso numero di elementi della scala
    let counts = new Array(scale.length).fill(0);

    // Conta le occorrenze
    props.answers.forEach(response => {
        let index = scale.indexOf(response);
        if (index !== -1) {
            counts[index]++;
        }
    });

    const data = scale.map((label, index) => ({ value: counts[index], label }));

    return (
        <View style={{ borderColor: duoColors.stepNotCompletedIconBorder, ...styles.resultCard }}>
            <Text style={{ color: duoColors.text, ...styles.resultCardSubtitle }} allowFontScaling={true} adjustsFontSizeToFit={true}>Risposte della classe:</Text>
            {data.map((d, i) => <View key={i} style={styles.resultScalaContainer}><Text style={{ color: props.correct === i ? duoColors.primary : duoColors.text, ...styles.resultScalaLabel }}>{d.label}:</Text><Text style={{ color: props.correct === i ? duoColors.primary : duoColors.text, ...styles.resultScalaValue }}>{d.value}</Text></View>)}
            <Text style={{ color: duoColors.text, ...styles.resultCardSubtitle }}>La tua risposta:</Text>
            <Text style={{ color: duoColors.text, ...styles.resultScalaLabel }} allowFontScaling={true} adjustsFontSizeToFit={true}>
                {props.studentAnswer === props.options[props.correct] ? <FontAwesome6 size={15} name='check' color={duoColors.successButton} /> : <FontAwesome6 size={15} name='x' color={duoColors.primaryButton} />}
                &nbsp;
                {props.studentAnswer}
            </Text>
        </View>
    );
}

function RisultatiBingo(props) {
    const duoColors = props.duoColors;

    return (
        <View style={{ borderColor: duoColors.stepNotCompletedIconBorder, ...styles.resultCard }}>
            <Text style={{ color: duoColors.text, ...styles.resultCardRispostaStudente }} allowFontScaling={true} adjustsFontSizeToFit={true}>
                Il {(props.answers.reduce((count, a) => a ? ++count : count, 0) / props.numStudenti * 100).toFixed(2)}% di persone della classe ha completato questo obiettivo del bingo.
            </Text>
            <Text style={{ color: duoColors.text, ...styles.resultCardRispostaStudente }} allowFontScaling={true} adjustsFontSizeToFit={true}>
                {props.studentAnswer ? 'Hai completato questo obiettivo del bingo.' : 'Non hai completato questo obiettivo del bingo.'}
            </Text>
        </View>
    );
}

function RisultatiStorytelling(props: any) {
    const { attivita, risultati, risultatiStudente, duoColors } = props;

    // Calcolo della media
    let somma = 0;
    for (let i = 0; i < risultati.length; i++) {
        somma += risultati[i];
    }
    const media = risultati.length > 0 ? somma / risultati.length : 0;
    const mediaFormatted = media.toFixed(2);

    // Logica per determinare lo stato (Vittoria/Sconfitta)
    const isSuccess = media >= 0;
    const isCompetitive = attivita.isCompetitive;

    // Colori di stato
    const successColor = duoColors.successButton; // Verde
    const failColor = '#E53935';    // Rosso
    const neutralColor = duoColors.stepNotCompletedIconBackground; // Colore tema

    // Configurazione del banner in base al risultato
    const getStatusConfig = () => {
        if (isCompetitive) return null; // In competitivo magari non c'è un messaggio "di gruppo"

        if (isSuccess) {
            return {
                color: successColor,
                icon: 'face-smile-beam',
                title: 'Ottimo lavoro!',
                message: 'Congratulazioni! Come classe avete affrontato la storia con successo senza dare troppa attenzione allo smartphone!'
            };
        } else {
            return {
                color: failColor,
                icon: 'face-frown-open',
                title: 'Peccato...',
                message: 'Oh no! Come classe non siete riusciti ad affrontare con successo la sfida e avete dedicato troppa attenzione allo smartphone!'
            };
        }
    };

    const statusConfig = getStatusConfig();

    return (
        <View style={[styles2.container]}>

            {!isCompetitive && statusConfig && (
                <View style={[styles2.banner, { backgroundColor: statusConfig.color }]}>
                    <View style={styles2.iconContainer}>
                        <FontAwesome6 name={statusConfig.icon} size={40} color="#fff" />
                    </View>
                    <View style={styles2.textContainer}>
                        <Text style={styles2.bannerTitle}>{statusConfig.title}</Text>
                        <Text style={styles2.bannerMessage}>{statusConfig.message}</Text>
                    </View>
                </View>
            )}

            <View style={styles2.statsContainer}>

                <View style={[styles2.statCard, { borderColor: duoColors.stepNotCompletedIconBorder }]}>
                    <View style={styles2.statHeader}>
                        <FontAwesome6 name="users" size={16} color={duoColors.primary} />
                        <Text style={[styles2.statLabel, { color: duoColors.text }]}> Media Classe</Text>
                    </View>
                    <Text style={[styles2.statValue, { color: duoColors.primary }]}>
                        {mediaFormatted}
                    </Text>
                </View>

                <View style={[styles2.statCard, { backgroundColor: duoColors.background, borderColor: duoColors.stepNotCompletedIconBorder }]}>
                    <View style={styles2.statHeader}>
                        <FontAwesome6 name="user" size={16} color={duoColors.primary} />
                        <Text style={[styles2.statLabel, { color: duoColors.text }]}> Il tuo Punteggio</Text>
                    </View>
                    <Text style={[styles2.statValue, { color: duoColors.primary }]}>
                        {risultatiStudente}
                    </Text>
                </View>

            </View>


            <View style={styles2.footerNote}>
                <Text style={{ color: duoColors.text, textAlign: 'center', opacity: 0.8, fontSize: 12 }}>
                    {risultatiStudente > media
                        ? "Hai ottenuto un punteggio superiore alla media della classe!"
                        : risultatiStudente == media ? "Hai ottenuto un punteggio uguale alla media della classe." : "Hai ottenuto un punteggio inferiore alla media della classe."}
                </Text>
            </View>

        </View>
    );
}

function RisultatiForest(props: any) {
    const {
        attivita,
        risultati,
        risultatiStudente,
        saniStudente,
        saniClasse,
        danneggiatiStudente,
        danneggiatiClasse,
        numStudenti,
        duoColors
    } = props;

    const [forestOpen, setForestOpen] = useState(true);

    // Calcolo totali
    const totStudente = saniStudente + danneggiatiStudente;
    const totClasse = saniClasse + danneggiatiClasse;

    // Calcolo medie
    const mediaSaniClasse = numStudenti > 0 ? saniClasse / numStudenti : 0;
    const mediaDanneggiatiClasse = numStudenti > 0 ? danneggiatiClasse / numStudenti : 0;

    // Gestione caso foresta vuota
    const forestaToShow = attivita.isCompetitive ? risultatiStudente : risultati;
    const forestaVuota = !forestaToShow || !Array.isArray(forestaToShow) || forestaToShow.length === 0;

    // Determina lo stato del risultato
    const isCompetitive = attivita.isCompetitive;
    const isSuccess = isCompetitive
        ? saniStudente >= mediaSaniClasse && danneggiatiStudente <= mediaDanneggiatiClasse
        : saniClasse > danneggiatiClasse;

    // Colori di stato
    const successColor = duoColors.successButton;
    const warningColor = '#FF9800';

    // Configurazione del banner
    const getStatusConfig = () => {
        if (isCompetitive) {
            if (totStudente === 0) {
                return {
                    color: warningColor,
                    icon: 'tree',
                    title: 'Foresta vuota',
                    message: 'Non hai ancora piantato alberi nella tua foresta!'
                };
            }
            if (isSuccess) {
                return {
                    color: successColor,
                    icon: 'tree',
                    title: 'Ottimo lavoro!',
                    message: 'La tua foresta sta crescendo rigogliosa! Hai più alberi sani rispetto alla media della classe.'
                };
            } else {
                return {
                    color: warningColor,
                    icon: 'seedling',
                    title: 'Continua così!',
                    message: 'La tua foresta ha bisogno di cure. Cerca di far crescere più alberi sani!'
                };
            }
        } else {
            if (totClasse === 0) {
                return {
                    color: warningColor,
                    icon: 'tree',
                    title: 'Foresta vuota',
                    message: 'La classe non ha ancora piantato alberi nella foresta!'
                };
            }
            if (isSuccess) {
                return {
                    color: successColor,
                    icon: 'tree',
                    title: 'Foresta rigogliosa!',
                    message: 'Complimenti! La foresta della classe sta crescendo sana e forte grazie al contributo di tutti.'
                };
            } else {
                return {
                    color: warningColor,
                    icon: 'seedling',
                    title: 'Foresta in difficoltà',
                    message: 'La foresta della classe ha bisogno di più attenzione. Collabora con i tuoi compagni per farla crescere!'
                };
            }
        }
    };

    const statusConfig = getStatusConfig();

    // Calcola percentuale alberi sani
    const percentualeSani = totStudente > 0 ? ((saniStudente / totStudente) * 100).toFixed(0) : '0';
    const percentualeSaniClasse = totClasse > 0 ? ((saniClasse / totClasse) * 100).toFixed(0) : '0';

    // Messaggio footer
    const getFooterMessage = () => {
        if (isCompetitive) {
            if (saniStudente > mediaSaniClasse) {
                return "Hai più alberi sani della media della classe!";
            } else if (saniStudente === mediaSaniClasse) {
                return "Sei nella media della classe.";
            } else {
                return "Hai meno alberi sani della media. Puoi migliorare!";
            }
        } else {
            const contributo = totClasse > 0 ? ((totStudente / totClasse) * 100).toFixed(1) : '0';
            return `Hai contribuito con il ${contributo}% degli alberi della foresta.`;
        }
    };

    return (
        <View style={forestStyles.container}>
            {/* Banner di stato */}
            <View style={[forestStyles.banner, { backgroundColor: statusConfig.color }]}>
                <View style={forestStyles.iconContainer}>
                    <FontAwesome6 name={statusConfig.icon} size={40} color="#fff" />
                </View>
                <View style={forestStyles.textContainer}>
                    <Text style={forestStyles.bannerTitle}>{statusConfig.title}</Text>
                    <Text style={forestStyles.bannerMessage}>{statusConfig.message}</Text>
                </View>
            </View>

            {/* Stats Cards */}
            <View style={forestStyles.statsContainer}>
                {/* Card Tu */}
                <View style={[forestStyles.statCard, { borderColor: duoColors.stepNotCompletedIconBorder }]}>
                    <View style={forestStyles.statHeader}>
                        <FontAwesome6 name="user" size={16} color={duoColors.primary} />
                        <Text style={[forestStyles.statLabel, { color: duoColors.text }]}> I tuoi alberi</Text>
                    </View>
                    <View style={forestStyles.statRow}>
                        <View style={forestStyles.statItem}>
                            <FontAwesome6 name="tree" size={20} color={duoColors.successButton} />
                            <Text style={[forestStyles.statNumber, { color: duoColors.successButton }]}>{saniStudente}</Text>
                            <Text style={[forestStyles.statSubLabel, { color: duoColors.text }]}>Sani</Text>
                        </View>
                        <View style={[forestStyles.statDivider, { backgroundColor: duoColors.stepNotCompletedIconBorder }]} />
                        <View style={forestStyles.statItem}>
                            <FontAwesome6 name="tree" size={20} color="#E57373" />
                            <Text style={[forestStyles.statNumber, { color: '#E57373' }]}>{danneggiatiStudente}</Text>
                            <Text style={[forestStyles.statSubLabel, { color: duoColors.text }]}>Danneggiati</Text>
                        </View>
                        <View style={[forestStyles.statDivider, { backgroundColor: duoColors.stepNotCompletedIconBorder }]} />
                        <View style={forestStyles.statItem}>
                            <FontAwesome6 name="chart-simple" size={20} color={duoColors.primary} />
                            <Text style={[forestStyles.statNumber, { color: duoColors.primary }]}>{percentualeSani}%</Text>
                            <Text style={[forestStyles.statSubLabel, { color: duoColors.text }]}>Salute</Text>
                        </View>
                    </View>
                </View>

                {/* Card Classe */}
                <View style={[forestStyles.statCard, { borderColor: duoColors.stepNotCompletedIconBorder }]}>
                    <View style={forestStyles.statHeader}>
                        <FontAwesome6 name="users" size={16} color={duoColors.primary} />
                        <Text style={[forestStyles.statLabel, { color: duoColors.text }]}> Classe</Text>
                    </View>
                    <View style={forestStyles.statRow}>
                        <View style={forestStyles.statItem}>
                            <FontAwesome6 name="tree" size={20} color={duoColors.successButton} />
                            <Text style={[forestStyles.statNumber, { color: duoColors.successButton }]}>{saniClasse}</Text>
                            <Text style={[forestStyles.statSubLabel, { color: duoColors.text }]}>Sani</Text>
                        </View>
                        <View style={[forestStyles.statDivider, { backgroundColor: duoColors.stepNotCompletedIconBorder }]} />
                        <View style={forestStyles.statItem}>
                            <FontAwesome6 name="tree" size={20} color="#E57373" />
                            <Text style={[forestStyles.statNumber, { color: '#E57373' }]}>{danneggiatiClasse}</Text>
                            <Text style={[forestStyles.statSubLabel, { color: duoColors.text }]}>Danneggiati</Text>
                        </View>
                        <View style={[forestStyles.statDivider, { backgroundColor: duoColors.stepNotCompletedIconBorder }]} />
                        <View style={forestStyles.statItem}>
                            <FontAwesome6 name="chart-simple" size={20} color={duoColors.primary} />
                            <Text style={[forestStyles.statNumber, { color: duoColors.primary }]}>{percentualeSaniClasse}%</Text>
                            <Text style={[forestStyles.statSubLabel, { color: duoColors.text }]}>Salute</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Forest Visualization Section */}
            <View style={[forestStyles.forestSection, { borderColor: duoColors.stepNotCompletedIconBorder }]}>
                <TouchableOpacity
                    style={[
                        forestStyles.forestHeader,
                        !forestOpen && { borderBottomWidth: 0, paddingBottom: 0 }
                    ]}
                    onPress={() => setForestOpen(prev => !prev)}
                    activeOpacity={0.7}
                >
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                        <FontAwesome6 name="tree" size={18} color={duoColors.primary} />
                        <Text style={[forestStyles.forestTitle, { color: duoColors.text }]}>
                            {isCompetitive ? ' La tua foresta' : ' La foresta della classe'}
                        </Text>
                    </View>
                    <FontAwesome6
                        name={forestOpen ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color={duoColors.text}
                    />
                </TouchableOpacity>
                {forestOpen && (
                    forestaVuota ? (
                        <View style={forestStyles.emptyForestContainer}>
                            <FontAwesome6 name="seedling" size={48} color={duoColors.stepNotStartedIconBorder} />
                            <Text style={[forestStyles.emptyForestText, { color: duoColors.text }]}>
                                Nessun albero presente nella foresta per questa attività.
                            </Text>
                        </View>
                    ) : (
                        <Foresta foresta={isCompetitive ? risultatiStudente : risultati} />
                    )
                )}
            </View>

            {/* Footer Note */}
            <View style={forestStyles.footerNote}>
                <Text style={{ color: duoColors.text, textAlign: 'center', opacity: 0.8, fontSize: 12 }}>
                    {getFooterMessage()}
                </Text>
            </View>
        </View>
    );
}

function RisultatiRiflessione(props) {
    const [open, setOpen] = useState(false);

    const duoColors = props.duoColors;

    return (
        <View style={styles.resultCardContainer}>
            <TouchableOpacity style={{ backgroundColor: duoColors.stepNotCompletedIconBackground, ...styles.resultCardToggle }} onPress={() => setOpen(o => !o)}>
                <Text style={{ color: duoColors.text, ...styles.resultCardToggleText }} allowFontScaling={true} adjustsFontSizeToFit={true}>Risposte del {props.day}</Text>
                {open ? <FontAwesome size={iconSize} name="caret-up" color={duoColors.text} />
                    : <FontAwesome size={iconSize} name="caret-down" color={duoColors.text} />}
            </TouchableOpacity>
            {open && <View style={{ borderColor: duoColors.stepNotCompletedIconBorder, ...styles.resultCard }}>
                {props.risultatiStudente ?
                    <View>
                        {props.attivita.domande.slice(0, props.attivita.numQuestions).map((d, i) => (
                            <View key={'riflessione-' + props.day + '-q' + (i + 1)}>
                                <Text style={{ color: duoColors.text, ...styles.resultCardText }}>{d.testo}</Text>
                                <Text style={{ color: duoColors.text, ...styles.resultCardText }}>{props.risultatiStudente['q' + (i + 1)].message}</Text>
                            </View>
                        ))}
                    </View>
                    : <Text style={{ color: duoColors.text, ...styles.resultCardText }}>In questa data non hai risposto alle domande per la tua riflessione giornaliera.</Text>}
            </View>}
        </View>
    );
}

function Foresta(props) {
    // Tipizzo props come any per evitare errori
    const foresta = props.foresta as any[];
    if (!foresta || foresta.length === 0) return null;

    // Filtra alberi validi e logga quelli invalidi
    const validTrees = foresta.filter((albero, idx) => {
        const isValid = albero && typeof albero === 'object' && typeof albero.tipoAlbero === 'string';
        if (!isValid) {
            console.warn('Elemento foresta non valido:', albero, 'indice:', idx);
        }
        return isValid;
    });
    if (validTrees.length === 0) return null;

    // Shuffle array (Fisher-Yates)
    const shuffled = [...validTrees];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Configurazione immagini
    const getImageUrl = (tipoAlbero: string) => tipoAlbero === 'sano'
        ? 'https://cdn-icons-png.flaticon.com/512/4591/4591920.png'
        : 'https://cdn-icons-png.flaticon.com/512/4591/4591856.png';

    // Calcolo righe: alterno tra righe dispari (n) e pari (n-1)
    // Es: 5,4,5,4,5...
    const maxPerRow = 5; // puoi cambiare per più alberi per riga
    let rows: any[][] = [];
    let i = 0;
    let isOdd = true;
    while (i < shuffled.length) {
        const n = isOdd ? maxPerRow : maxPerRow - 1;
        rows.push(shuffled.slice(i, i + n));
        i += n;
        isOdd = !isOdd;
    }

    return (
        <View style={{ alignItems: 'center', justifyContent: 'center', marginVertical: 10 }}>
            {rows.map((row, rowIdx) => (
                <View key={rowIdx} style={{ flexDirection: 'row', justifyContent: 'center', alignSelf: 'center', marginVertical: 2 }}>
                    {row.map((albero: any, idx: number) => (
                        <Image
                            key={idx}
                            source={{ uri: getImageUrl(albero.tipoAlbero) }}
                            style={{ width: 50, height: 50, resizeMode: 'contain', marginHorizontal: 2 }}
                            accessibilityLabel={albero.tipoAlbero === 'sano' ? 'Albero cresciuto' : 'Albero morto'}
                        />
                    ))}
                </View>
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    resultCardContainer: {
        margin: 10
    },
    resultCardToggle: {
        flex: 1,
        padding: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 5
    },
    resultCardToggleText: {
        fontSize: 25,
        maxWidth: '80%'
    },
    resultMessage: {
        fontSize: 15,
        margin: 10,
        textAlign: 'justify',
        flex: 1,
        maxWidth: '90%'
    },
    resultCard: {
        padding: 5,
        flexDirection: 'column',
        flexWrap: 'wrap',
        borderWidth: 1,
        borderTopWidth: 0,
        borderBottomLeftRadius: 5,
        borderBottomRightRadius: 5,
        alignItems: 'center',

    },
    risultatiTitolo: {
        fontSize: 30,
        textAlign: 'center',
        flex: 1,
        margin: 5,
        maxWidth: '80%'
    },
    resultCardSubtitle: {
        fontSize: 20,
        textAlign: 'center',
        flex: 1,
        margin: 5
    },
    resultCardRispostaStudente: {
        fontSize: 15,
        textAlign: 'justify',
        flex: 1,
        margin: 10,
        maxWidth: '90%'
    },
    resultScalaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        margin: 5
    },
    resultScalaLabel: {
        textAlign: 'left',
        flexGrow: 0,
        fontSize: 15,
        maxWidth: '80%'
    },
    resultScalaValue: {
        textAlign: 'right',
        flex: 1,
        flexShrink: 1,
        fontSize: 15
    },
    resultCardText: {
        fontSize: 15,
        textAlign: 'center',
        margin: 10
    }
});

const styles2 = StyleSheet.create({
    container: {
        paddingVertical: 10,
        width: '100%',
    },
    // Banner Styles
    banner: {
        flexDirection: 'row',
        padding: 20,
        borderRadius: 12,
        marginBottom: 20,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    iconContainer: {
        marginRight: 15,
        justifyContent: 'center',
        alignItems: 'center'
    },
    textContainer: {
        flex: 1,
    },
    bannerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    bannerMessage: {
        fontSize: 14,
        color: '#fff',
        lineHeight: 20,
    },
    // Stats Grid Styles
    statsContainer: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        marginBottom: 20,
        marginHorizontal: 10,
        gap: 15,
    },
    statCard: {
        flex: 1,
        width: '100%', // Due card affiancate
        padding: 15,
        borderRadius: 12,
        borderWidth: 1, // Bordo sottile per definizione
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff', // Fallback
        // Ombra leggera
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
        flexDirection: 'column',
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
        opacity: 0.7
    },
    statLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 5,
        textTransform: 'uppercase'
    },
    statValue: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    footerNote: {
        marginTop: 5,
        paddingHorizontal: 10
    }
});

const forestStyles = StyleSheet.create({
    container: {
        paddingVertical: 10,
        paddingHorizontal: 10,
        width: '100%',
    },
    // Banner Styles
    banner: {
        flexDirection: 'row',
        padding: 20,
        borderRadius: 12,
        marginBottom: 15,
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
    },
    iconContainer: {
        marginRight: 15,
        justifyContent: 'center',
        alignItems: 'center'
    },
    textContainer: {
        flex: 1,
    },
    bannerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 5,
    },
    bannerMessage: {
        fontSize: 14,
        color: '#fff',
        lineHeight: 20,
    },
    // Stats Container
    statsContainer: {
        flexDirection: 'column',
        gap: 12,
        marginBottom: 15,
    },
    statCard: {
        width: '100%',
        padding: 15,
        borderRadius: 12,
        borderWidth: 1,
        backgroundColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    statHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        opacity: 0.8,
    },
    statLabel: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    statRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 4,
    },
    statSubLabel: {
        fontSize: 11,
        marginTop: 2,
        opacity: 0.7,
    },
    statDivider: {
        width: 1,
        height: 50,
    },
    // Forest Section
    forestSection: {
        borderRadius: 12,
        borderWidth: 1,
        backgroundColor: '#fff',
        padding: 15,
        marginBottom: 15,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    forestHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    forestTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    emptyForestContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 30,
    },
    emptyForestText: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 12,
        opacity: 0.7,
    },
    footerNote: {
        marginTop: 5,
        paddingHorizontal: 10,
        marginBottom: 20,
    },
});
