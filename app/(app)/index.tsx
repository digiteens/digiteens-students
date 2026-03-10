import { SafeAreaView } from "react-native-safe-area-context";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View, StyleSheet, RefreshControl, ImageBackground } from "react-native";
import { Colors, ColorsDuo } from '@/constants/Colors';
import ActivityPresentationCard from '@/components/ActivityPresentationCard';
import { getArgomenti, getProgrammate, listenToMessages } from "@/firebase/firebaseConfig";
import { ButtonDuoArgSelector } from "@/components/uiElements/ButtonDuo";
import { useSession } from "@/context/ctx";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";


import dayjs from 'dayjs';
import { useStyles } from "@/constants/Styles";

const ImmagineBG = require('@/assets/images/ImmagineBG.png');

export default function Index() {
  const { mode, classe, reload, setReload, user } = useSession();
  const scrollViewRef = useRef<ScrollView>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [argomenti, setArgomenti] = useState<any[]>([]);
  const [selectedArg, setSelectedArg] = useState<string>('arg1');
  const [moduli, setModuli] = useState<any[]>([]);
  const [currentModuli, setCurrentModuli] = useState<any[]>([]);
  const [programmate, setProgrammate] = useState<any[]>([]);
  const myColors = mode == false ? Colors.light.colors : Colors.dark.colors;
  const duoColors = mode == false ? ColorsDuo.light : ColorsDuo.dark;
  const duoStyles = useStyles();

  // Funzione condivisa per caricare dati e aggiornare gli stati
  const loadData = async (forceReload = false, skipLoading = false) => {
    if (!skipLoading) {
      setLoading(true);
    }
    try {
      let args = argomenti;
      let myArgsTemp = [];
      let mySelectedArg = selectedArg;
      // Se è il primo caricamento o serve forzare il reload degli argomenti
      if (argomenti.length === 0 || forceReload) {
        args = await getArgomenti();
        myArgsTemp = args.map(a => ({ nome: a.nome, id: a.id, moduli: a.moduli }));
      } else {
        myArgsTemp = argomenti;
      }

      const progTemp = await getProgrammate(classe?.programmate);
      const prog = progTemp.filter(a => a?.id?.startsWith('att'));
      let temp = prog.filter(a => a.attivazione !== undefined);

      // Determina l'argomento selezionato solo al primo caricamento o se forzato
      if ((argomenti.length === 0 || forceReload) && temp.length > 0 && temp[temp.length - 1].path) {
        mySelectedArg = temp[temp.length - 1].path.split('/')[0];
        setSelectedArg(mySelectedArg);
      } else if (argomenti.length === 0 || forceReload) {
        mySelectedArg = 'arg0';
        setSelectedArg(mySelectedArg);
      }

      const myArgs = myArgsTemp.map(a => a.id === mySelectedArg ? { ...a, currentArg: true } : a);
      setArgomenti(myArgs);

      const myProgs = prog.map(a => {
        if (!a.path) {
          console.warn("Attività programmata senza percorso:", a);
          return a;
        }
        const arg = args.find(arg => arg.id === a.path.split('/')[0]);
        if (!arg) return a;
        const attivita = arg.moduli[a.path.split('/')[1]].attivita[a.path.split('/')[2]];
        return ({ ...a, ...attivita });
      });
      setProgrammate(myProgs);

      let myMods: any[] = [];
      myArgs.forEach(a => {
        let mod = a.moduli;
        const mods = Object.keys(mod).map(m => ({ id: m, nome: mod[m].nome, arg: a.id }));
        myMods.push(...mods);
      });
      setModuli(myMods);
      setCurrentModuli(myMods.filter(m => m.arg === mySelectedArg && myProgs.some(p => p?.path?.startsWith(m.arg + '/' + m.id))));
      if (forceReload) setReload(false);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      if (!skipLoading) {
        setLoading(false);
      }
    }
  };

  // Primo caricamento
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload e cambio argomento
  useEffect(() => {
    if (argomenti.length > 0) {
      loadData(reload);
    }
    console.log("selectedArg", selectedArg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reload, selectedArg]);

  const [lista, setLista] = useState(classe?.id); // Lista selezionata
  const [messages, setMessages] = useState([]); // Messaggi ricevuti

  useEffect(() => {
    if (!lista) return;
    // Ascolta i messaggi della lista selezionata
    const unsubscribe = listenToMessages(lista, setMessages);
    // Cleanup quando si cambia lista o si esce dalla pagina
    return () => unsubscribe && unsubscribe();
  }, [lista]);

  useEffect(() => {
    setReload(!reload);
  }, [messages])

  useEffect(() => {
    if (!loading && scrollViewRef.current) {
      // Scroll automatico a fondo pagina dopo il caricamento
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [loading, currentModuli]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadData(true, true);
    } finally {
      setRefreshing(false);
    }
  };

  if (loading || argomenti.length === 0 || moduli.length === 0) {
    return (
      <ImageBackground
        source={ImmagineBG}
        style={{ flex: 1 }}
        imageStyle={{ opacity: 0.5, resizeMode: 'cover' }}
      >
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: 'transparent' }}>
          <ActivityIndicator size="large" color={myColors.onPrimary} />
        </View>
      </ImageBackground>
    );
  }


  return (
    <ImageBackground
      source={ImmagineBG}
      style={{ flex: 1 }}
      imageStyle={{ opacity: 0.11, resizeMode: 'cover' }}
    >
      <SafeAreaView style={[duoStyles.container, { backgroundColor: 'transparent' }]}>
        <Text style={{ color: myColors.onPrimary, ...styles.title }}>Il tuo percorso</Text>
          <ButtonDuoArgSelector  selectedArg={selectedArg} setSelectedArg={setSelectedArg as any} argomenti={argomenti.map(a => ({ value: a.id, label: a.nome, key: a.id, current: a.currentArg ? true : false }))} />
        <ScrollView
          style={{ flex: 1, paddingHorizontal: 10,  }}
          contentInsetAdjustmentBehavior="automatic"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-start', alignItems:'center'}}
          ref={scrollViewRef}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={duoColors.primaryButton}
              colors={[duoColors.primaryButton]}
            />
          }
        >
          {currentModuli.length && currentModuli.length > 0 ?
            currentModuli.map((m, index) => <View style={styles.moduloContainer} key={selectedArg + '/' + m.id} >

              {programmate.filter(p => p?.path?.startsWith(selectedArg + '/' + m.id))
                .map((a, i) =>
                  <>
                  {index % 2 === 0 ? (
                    <>
                    <View style={{ width: '100%', flexDirection: 'row',alignItems: 'center'}}>

                      <ActivityPresentationCard title={a.tipo} state={a.chiusura ? 'chiusa' : a.attivazione && dayjs(a.attivazione).isBefore(dayjs()) ? 'in corso' : 'in programma'} key={selectedArg + '/' + m.id + a.id} myColors={myColors} activity={a}  />
                      <Text allowFontScaling={true}  style={{ color: myColors.onPrimary, borderBottomColor: myColors.onPrimary, width: '70%', fontSize: 24, fontWeight: 'bold', paddingLeft: 10}}>
                  {m.nome}
                  </Text>
                      </View>

                    </>
                  ) : (
                    <>
                    <View style={{ width: '100%', flexDirection: 'row',alignItems: 'center'}}>
                    <Text allowFontScaling={true}  style={{ color: myColors.onPrimary, borderBottomColor: myColors.onPrimary, width: '70%', fontSize: 24, fontWeight: 'bold', paddingRight: 10}}>
                      {m.nome}
                      </Text>
                    <ActivityPresentationCard title={a.tipo} state={a.chiusura ? 'chiusa' : a.attivazione && dayjs(a.attivazione).isBefore(dayjs()) ? 'in corso' : 'in programma'} key={selectedArg + '/' + m.id + a.id} myColors={myColors} activity={a} />


                      </View>
                    </>
                  )}
                      </>

                )}
            </View>) :
            <View style={styles.noActivityContainer}>
              <FontAwesome6 name="clipboard-list" size={48} color={duoColors.text} />
              <Text style={[styles.noActivityText, { color: duoColors.text }]}>
                Non ci sono ancora attività, aspetta che il professore le programmi!
              </Text>
            </View>}

        </ScrollView>

      </SafeAreaView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  homepageContainer: {
    flex: 1
  },
  homepage: {
    flex: 1
  },
  homePageScroll: {
    // Rimosso flexGrow e justifyContent per evitare allineamento in basso
    alignItems: "center"
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    margin: 10,
    textAlign: 'center'
  },
  moduloContainer: {
    width: '100%',
    padding: 10,
    paddingBottom: 40,

  },
  moduloText: {
    fontSize: 15,
    width: '100%',
    textAlign: 'center',
    paddingVertical: 5,
    borderTopWidth: 1,
    fontWeight: 'bold'
  },
  noActivityContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  noActivityText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
  },
  reloadButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    padding: 15,
    borderRadius: 50,
    elevation: 5,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2
  }
});
