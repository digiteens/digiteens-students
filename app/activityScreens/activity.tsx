import { useEffect, useState } from "react";
import { Colors } from '@/constants/Colors';
import { Text } from "react-native";

import { useLocalSearchParams, useRouter, usePathname } from "expo-router";

import dayjs from 'dayjs';

import StoryGameActivity from '../../components/StoryGameActivity';
import QuestionarioActivity from '../../components/QuestionarioActivity';
import BingoActivity from '../../components/BingoActivity';
import RiflessioneActivity from '../../components/RiflessioneActivity';
import ForestActivity from '../../components/ForestActivity';

import { listenToMessages, getArgomenti, getProgrammate } from "@/firebase/firebaseConfig";
import { useSession } from "@/context/ctx";

export default function StorytellingActivityScreen(){
    const {mode, classe} = useSession();
    const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;
    const params = useLocalSearchParams();
    const activity = params.activity ? JSON.parse(params.activity) : "Nessuna attività";
    const router = useRouter();
    const pathname = usePathname();

    const [messages, setMessages] = useState([]);
    const [lista, setLista] = useState(classe?.id);
    const [reload, setReload] = useState(false);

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


    // Recupera l'attività aggiornata dal database e controlla se è chiusa
    async function checkIfActivityIsClosed(activity) {
        //console.log('[checkIfActivityIsClosed] INIZIO', activity);
        if (!activity || !activity.id) {
            //console.log('[checkIfActivityIsClosed] activity o activity.id mancante');
            return false;
        }
        try {
            // Recupera le attività programmate della classe
            const programmate = await getProgrammate(classe.programmate);
            //console.log('[checkIfActivityIsClosed] programmate:', programmate);
            // Trova l'attività programmata corrispondente
            const progAtt = programmate.find(a => a.id === activity.id);
            if (!progAtt) {
                //console.log('[checkIfActivityIsClosed] progAtt non trovato');
                return false;
            }
            // Recupera anche i dati aggiornati dell'attività dal percorso
            if (!progAtt.path) {
                //console.log('[checkIfActivityIsClosed] progAtt.path mancante');
                return false;
            }
            const args = await getArgomenti();
            //console.log('[checkIfActivityIsClosed] args:', args);
            const pathParts = progAtt.path.split('/');
            if (pathParts.length < 3) {
                //console.log('[checkIfActivityIsClosed] pathParts troppo corto', pathParts);
                return false;
            }
            const arg = args.find(arg => arg.id === pathParts[0]);
            if (!arg) {
                //console.log('[checkIfActivityIsClosed] arg non trovato', pathParts[0]);
                return false;
            }
            const mod = arg.moduli[pathParts[1]];
            if (!mod) {
                //console.log('[checkIfActivityIsClosed] mod non trovato', pathParts[1]);
                return false;
            }
            const att = mod.attivita[pathParts[2]];
            if (!att) {
                //console.log('[checkIfActivityIsClosed] att non trovato', pathParts[2]);
                return false;
            }
            if (!att.chiusura && !progAtt.chiusura) {
                //console.log('[checkIfActivityIsClosed] Nessun campo chiusura in att o progAtt');
                return false;
            }
            // La data di chiusura può essere in att o in progAtt (preferisci att se presente)
            const chiusuraDate = dayjs(att.chiusura || progAtt.chiusura);
            if (!chiusuraDate.isValid()) {
                //console.log('[checkIfActivityIsClosed] chiusuraDate non valida', att.chiusura, progAtt.chiusura);
                return false;
            }
            const isClosed = chiusuraDate.isBefore(dayjs());
            //console.log('[checkIfActivityIsClosed] chiusuraDate:', chiusuraDate.format(), 'isClosed:', isClosed);
            return isClosed;
        } catch (e) {
            //console.error('[checkIfActivityIsClosed] Errore nel recupero attività aggiornata:', e);
            return false;
        }
    }

    useEffect(() => {
        // Reindirizza solo se la pagina corrente è /activity
        if (!pathname || !pathname.endsWith('/activity')) return;
        const toResults = async (activity) => {
            const activityClosed = await checkIfActivityIsClosed(activity);
            if (activityClosed) {
                router.replace({
                    pathname: 'activityScreens/results',
                    params: {
                        resultPath: 'programmate/' + classe.programmate + '/' + activity.id + '/risultati',
                        attivita: JSON.stringify(activity)
                    }
                });
            }
        };
        toResults(activity);
    }, [reload, pathname]);

    switch(activity.tipo){
        case "storytelling":
            return (<StoryGameActivity activity={activity} myColors={myColors} />);
        case "questionario":
        case "quiz":
            return (<QuestionarioActivity activity={activity} myColors={myColors} />);
        case "bingo":
            return (<BingoActivity activity={activity} myColors={myColors} />);
        case "riflessionegiornaliera":
            return(<RiflessioneActivity activity={activity} myColors={myColors} />);
        case "forest":
            return(<ForestActivity activity={activity} myColors={myColors} />);
        default:
            return (<Text>Attività non supportata</Text>);
    }
}
