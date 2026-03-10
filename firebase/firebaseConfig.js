import { initializeApp, getApps } from "firebase/app";
import { getDatabase, onValue, ref, set, get, push, runTransaction } from "firebase/database";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";

require('dayjs');

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.FIREBASE_DATABASE_URL,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
let app;
if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage)
    });
} else {
    app = getApps()[0];
}

const db = getDatabase(app);

export function writeTest(activityObject){
  const argRef = ref(db, 'argomenti/arg1/moduli/mod3/attivita/att3');

  set(argRef, activityObject)
  .then(() => {
    console.log('Dati salvati con successo!');
  })
  .catch((error) => {
    console.error('Errore nel salvataggio dei dati:', error);
  });
}

export async function getTest() {
  const myref = ref(db, 'argomenti/arg1/moduli/mod3/attivita/att3/');
  return new Promise((res, rej) => {
    onValue(myref, (snapshot) => {
      const data = snapshot.val();
      res(data);
    }, (error) => {
      rej(error);
    });
  });
}

export async function getArgomenti() {
  const myref = ref(db, 'argomenti');
  try{
    const snapshot = await get(myref);
    const data = snapshot.val();
    return Object.keys(data).map(key => ({
      id: key,
      ...data[key]
    }));
  }
  catch(error){
    throw error;
  }
}

export async function getProgrammate(idProgrammate) {
  const myref = ref(db, 'programmate/' + idProgrammate);
  try{
    const snapshot = await get(myref);
    const data = snapshot.val();

    if(data === null || data === undefined){
      return [];
    }

    return Object.keys(data).map(key => ({
      id: key,
      ...data[key]
    })).sort((a, b) => {
      if(a.attivazione !== undefined && b.attivazione !== undefined)
        return dayjs(a.attivazione).diff(dayjs(b.attivazione));
      else if(a.attivazione)
        return -1;
      else if(b.attivazione)
        return 1;
      else if(a.priority !== undefined && b.priority !== undefined)
        return a.priority - b.priority;
      else
        return -1;
    });
  }
  catch(error){
    throw error;
  }
}

export async function getBadges() {
  const myref = ref(db, 'badge');
  try{
    const snapshot = await get(myref);
    const data = snapshot.val();
    return Object.keys(data).map(k => ({
      id: k,
      ...data[k]
    }));
  }
  catch(error){
    throw error;
  }
}

export async function assignBadge(uid, badgeId) {
  const myref = ref(db, 'utenti/' + uid + '/badgeottenuti');

  try{
    const snapshot = await get(myref);
    if(snapshot.exists())
      await set(myref, [...snapshot.val(), badgeId]);
    else
      await set(myref, [badgeId]);
  }
  catch(error){
    console.error("Errore nell'assegnazione del badge ottenuto:", error);
  }
}

export async function getUserClassFromId(uid) {
  const myref = ref(db, 'utenti/' + uid);
  try{
    const snapshot = await get(myref);
    const user = snapshot.val();
    const classref = ref(db, 'classi/' + user.classe);
    const classeSnapshot = await get(classref);
    const classe = classeSnapshot.val();
    return {user: user, classe: classe};
  }
  catch(error){
    throw error;
  }
}

// activity Id = id dell'attività tra le attività programmate
export async function postActivityResult(userId, activityId, resultObject, obtainedCurrency = 0){
  const argRef = ref (db, activityId + '/risultati');
  let punti = obtainedCurrency;

  try{
    await runTransaction(argRef, currentResults => {
      if (currentResults === null) {
        return [{ user: userId, ...resultObject }];
      }

      const idx = currentResults.findIndex(r => r.user === userId);
      if (idx >= 0) {
        punti -= currentResults[idx].obtainedCurrency ?? 0;
        currentResults[idx] = { user: userId, ...resultObject };
      } else {
        currentResults.push({ user: userId, ...resultObject });
      }
      return currentResults;
    });
  }
  catch(error){
    console.error("Errore nel salvataggio dei risultati:", error);
  }

  const userRef = ref(db, "utenti/" + userId + "/punti");
  if(punti > 0){
    try{
      await runTransaction(userRef, current => {
        if(current === null)
          return punti;
        else
          return current + punti;
      })
    }
    catch(error){
      console.error("Errore nel salvataggio dei punti: ", error);
    }
  }
}

export async function postNewTree(userId, activityId, treeData){
  const argRef = ref(db, activityId + '/risultati');
  let addPunti = false;

  try{
    await runTransaction(argRef, (results) => {
      if (results === null) {
        addPunti = true;
        return [{ user: userId, obtainedCurrency: 15, foresta: [treeData] }];
      }

      const rId = results.findIndex(r => r.user === userId);
      if (rId >= 0) {
        // aggiungo al campo foresta esistente
        results[rId].foresta = [...results[rId].foresta, treeData];
      } else {
        results.push({ user: userId, obtainedCurrency: 15, foresta: [treeData] });
        addPunti = true;
      }
      return results;
    });
  } catch(error){
    console.error("Errore nel salvataggio dei risultati:", error);
  }

  if(addPunti){
    const userRef = ref(db, "utenti/" + userId + "/punti");
    try{
      await runTransaction(userRef, current => (current ?? 0) + 15);
    } catch(error){
      console.error("Errore nel salvataggio dei punti: ", error);
    }
  }
}

export async function updateTreeStatus(userId, activityId, time, treeStatus){
  const argRef = ref (db, activityId + '/risultati');

  try{
    const snapshot = await get(argRef);
    const results = snapshot.val();
    const rId = results.findIndex(r => r.user === userId);
    const treeId = results[rId].foresta.findIndex(t => t.data === time);
    const statusRef = ref(db, activityId + '/risultati/' + rId + '/foresta/' + treeId + '/tipoAlbero');
    await set(statusRef, treeStatus);
  }
  catch(error){
    console.error("Errore nell'aggiornamento dello stato dell'albero:", error);
  }
}

export const getStudentActivityAnswers = async (userId, activityId) => {
  const argRef = ref(db, activityId + '/risultati');

  try{
    const snapshot = await get(argRef);
    const risultati = snapshot.val();
    const pos = risultati ? risultati.findIndex(r => r.user === userId) : -1;
    if(pos >= 0){
      return risultati[pos].answers;
    }
    else{
      return 'no data';
    }
  }
  catch(error){
    console.error("Errore nel recupero delle risposte: ", error)
  }
}

export const publishMessage = async (channel, message) => {
  if (!channel) return;

  const messagesRef = ref(db, "pubsub/" + channel + "/messages");
  const newMessageRef = push(messagesRef);
  await set(newMessageRef, {
    message,
    timestamp: Date.now(),
  });
};

export const getStudentiClasse = async (classeId) => {
  const myref = ref(db, 'utenti/');
  try{
    const snapshot = await get(myref);
    const users = snapshot.val();
    const myUsers = Object.values(users).filter(u => u.classe === classeId && u.ruolo === "studente").map(u => ({nome: u.nome, cognome: u.cognome, propic: u.propic, cover: u.coverpic, username: u.username}));

    return myUsers;
  }
  catch(error){
    throw error;
  }
}

export const getShopItems = async () => {
  const myref = ref(db, 'shop/');
  try{
    const snapshot = await get(myref);
    const shop = snapshot.val();

    return shop;
  }
  catch(error){
    throw error;
  }
}

export const listenToMessages = (channel, callback) => {
  if (!channel) return;

  const messagesRef = ref(db, "pubsub/" + channel + "/messages");

  return onValue(messagesRef, (snapshot) => {
    const data = snapshot.val();
    if (data) {
      callback(Object.values(data)); // Restituisce un array di messaggi
    } else {
      callback([]); // Nessun messaggio
    }
  });
};

export const equip = async (userId, tipoItem, itemId) => { // tipoItem: sfondi | avatar
  const userRef = ref(db, "utenti/" + userId + "/" + tipoItem + "Comprati");
  const itemRef = ref(db, "shop/" + tipoItem + "/" + itemId);

  try{
    const snapshot = await get(userRef);
    const userComprati = snapshot.val();

    if(!userComprati.includes(itemId)){
      throw "Non ancora comprato!";
    }

    const snapshot2 = await get(itemRef);
    const item = snapshot2.val();

    const equippedRef = ref(db, "utenti/" + userId + "/" + (tipoItem === "avatar" ? "propic" : "coverpic"));

    set(equippedRef, item.source)
      .then(() => {
        console.log('Equipaggiato con successo!');
      })
      .catch((error) => {
        throw "Errore nell'equipaggiare l'item: " + error;
      });
  }
  catch(error){
    throw error;
  }
};

export const buy = async (userId, tipoItem, itemId) => { // tipoItem: sfondi | avatar
  const userRef = ref(db, "utenti/" + userId);
  const itemRef = ref(db, "shop/" + tipoItem + "/" + itemId);

  try{
    const snapshot = await get(userRef);
    const user = snapshot.val();
    const userCurrency = user.punti;
    const userComprati = tipoItem === 'sfondi' ? user.sfondiComprati : user.avatarComprati;

    if(userComprati.includes(itemId)){
      throw "Non puoi acquistare un item due volte!";
    }

    const snapshot2 = await get(itemRef);
    const item = snapshot2.val();

    if(userCurrency < item.prezzo){
      throw "Non hai abbastanza soldi per comprare questo item!";
    }

    const newUserData = {...user};
    newUserData.punti -= item.prezzo;
    tipoItem === 'sfondi' ? newUserData.sfondiComprati = [...newUserData.sfondiComprati, itemId] : newUserData.avatarComprati = [...newUserData.avatarComprati, itemId];

    set(userRef, newUserData)
      .then(() => {
        console.log("Comprato con successo!");
      })
      .catch((error) => {
        throw "Errore nel comprare l'item: " + error;
      });
  }
  catch(error){
    throw error;
  }
};

export async function saveTailored(userId, tailored){
  const argRef = ref (db, 'utenti/' + userId);

  try{
    const snapshot = await get(argRef);
    const user = snapshot.val();
    await set(argRef, {...user, tailored: tailored, avatarComprati: [0, 1], badgeottenuti: ['nobadge'], coverpic: "https://static.vecteezy.com/system/resources/previews/019/887/657/non_2x/simple-monochrome-lines-background-free-vector.jpg", propic: "https://cdn-icons-png.flaticon.com/512/4869/4869736.png", punti: 0, sfondiComprati: [0]});
  }
  catch(error){
    console.error("Errore nel salvataggio: ", error);
  }
}

export async function getActivityResults(activity){
  const argRef = ref (db, activity);

  try{
    const snapshot = await get(argRef);
    return snapshot.val();
  }
  catch(error){
    console.error("Errore nel recupero dei risultati: ", error)
  }
}

// Funzione per ripristinare i dati demo su Firebase
export async function restoreDemoData() {
  const dbRef = ref(db);
  try {
    // Sostituisci il nodo 'programmate' con il contenuto del file di backup
    await set(ref(db, 'programmate'), {
  "prog1": {
    "att1": {
      "attivazione": "2025/09/23 22:34",
      "path": "arg0/mod1/att1",
      "risultati": [
        {
          "answers": {
            "q1": {
              "message": "Usare la tecnologia senza esagerare e senza che diventi una dipendenza"
            },
            "q2": {
              "message": "Passare troppe ore davanti ai videogiochi"
            },
            "q3": {
              "message": "Perché ci aiuta a non trascurare altre cose importanti come sport e amicizie"
            },
            "q4": {
              "message": "Negativa: stare sempre sui social. Positiva: mettersi un limite di tempo"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U1"
        },
        {
          "answers": {
            "q1": {
              "message": "Quando so staccarmi dal telefono"
            },
            "q2": {
              "message": "Guardare serie tutta la notte"
            },
            "q3": {
              "message": "Per non dormire male"
            },
            "q4": {
              "message": "Negativa: telefono a letto. Positiva: leggere un libro"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U2"
        },
        {
          "answers": {
            "q1": {
              "message": "Avere un rapporto sano con internet"
            },
            "q2": {
              "message": "Litigare nei commenti"
            },
            "q3": {
              "message": "Per non farsi influenzare troppo dai social"
            },
            "q4": {
              "message": "Negativa: confrontarsi con gli altri. Positiva: seguire pagine utili"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U3"
        },
        {
          "answers": {
            "q1": {
              "message": "Usare la tecnologia come aiuto"
            },
            "q2": {
              "message": "Non avere più tempo per gli amici"
            },
            "q3": {
              "message": "Per avere tempo anche per noi stessi"
            },
            "q4": {
              "message": "Negativa: controllare il telefono ogni 5 minuti. Positiva: spegnerlo mentre si studia"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U4"
        },
        {
          "answers": {
            "q1": {
              "message": "Equilibrio tra tempo online e offline"
            },
            "q2": {
              "message": "Essere sempre in chat"
            },
            "q3": {
              "message": "Perché senza equilibrio ci si isola"
            },
            "q4": {
              "message": "Negativa: usare il telefono mentre si studia. Positiva: usarlo per fare ricerche"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U5"
        },
        {
          "answers": {
            "q1": {
              "message": "Benessere digitale vuol dire non esagerare con lo schermo"
            },
            "q2": {
              "message": "Stare troppo sui social"
            },
            "q3": {
              "message": "Perché influisce sull’umore"
            },
            "q4": {
              "message": "Negativa: scroll infinito. Positiva: usare app per organizzarsi"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U6"
        },
        {
          "answers": {
            "q1": {
              "message": "Sentirsi bene anche se non si è connessi"
            },
            "q2": {
              "message": "Non riuscire a stare senza telefono"
            },
            "q3": {
              "message": "Per non diventare dipendenti"
            },
            "q4": {
              "message": "Negativa: dormire col telefono. Positiva: leggere un libro"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U7"
        },
        {
          "answers": {
            "q1": {
              "message": "Usare la tecnologia per migliorare la vita"
            },
            "q2": {
              "message": "Troppe notifiche"
            },
            "q3": {
              "message": "Perché altrimenti non ci si concentra"
            },
            "q4": {
              "message": "Negativa: avere sempre il telefono in classe. Positiva: modalità aereo"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U8"
        },
        {
          "answers": {
            "q1": {
              "message": "Un equilibrio tra vita reale e digitale"
            },
            "q2": {
              "message": "Ansia se non arrivano like"
            },
            "q3": {
              "message": "Per non dipendere dal giudizio degli altri"
            },
            "q4": {
              "message": "Negativa: controllare like. Positiva: usare i social per imparare"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U9"
        },
        {
          "answers": {
            "q1": {
              "message": "Non abusare della tecnologia"
            },
            "q2": {
              "message": "Navigare in siti poco sicuri"
            },
            "q3": {
              "message": "Per proteggere la nostra privacy"
            },
            "q4": {
              "message": "Negativa: condividere troppe info. Positiva: usare password sicure"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U10"
        },
        {
          "answers": {
            "q1": {
              "message": "Usare internet senza perdere la realtà"
            },
            "q2": {
              "message": "Trascurare la famiglia"
            },
            "q3": {
              "message": "Perché i rapporti reali sono più importanti"
            },
            "q4": {
              "message": "Negativa: telefono ai pasti. Positiva: videochiamate con amici lontani"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U11"
        },
        {
          "answers": {
            "q1": {
              "message": "Un uso intelligente della tecnologia"
            },
            "q2": {
              "message": "Studiare col telefono accanto"
            },
            "q3": {
              "message": "Per concentrarsi meglio"
            },
            "q4": {
              "message": "Negativa: distrarsi con i social. Positiva: usare app per allenarsi"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U12"
        },
        {
          "answers": {
            "q1": {
              "message": "Non dipendere troppo dai dispositivi"
            },
            "q2": {
              "message": "Essere sempre collegati"
            },
            "q3": {
              "message": "Per avere tempo per riposare"
            },
            "q4": {
              "message": "Negativa: usare il cellulare fino a tardi. Positiva: fare sport"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U13"
        },
        {
          "answers": {
            "q1": {
              "message": "Stare bene con e senza internet"
            },
            "q2": {
              "message": "Isolarsi dai compagni"
            },
            "q3": {
              "message": "Perché i rapporti umani sono importanti"
            },
            "q4": {
              "message": "Negativa: giocare online tutto il pomeriggio. Positiva: uscire con gli amici"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U14"
        },
        {
          "answers": {
            "q1": {
              "message": "Equilibrio tra tecnologia e vita"
            },
            "q2": {
              "message": "Restare sempre seduti"
            },
            "q3": {
              "message": "Per vivere meglio"
            },
            "q4": {
              "message": "Negativa: stare ore davanti al pc. Positiva: app di fitness"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U15"
        },
        {
          "answers": {
            "q1": {
              "message": "Un uso che non fa male alla salute"
            },
            "q2": {
              "message": "Guardare sempre video"
            },
            "q3": {
              "message": "Perché la salute è importante"
            },
            "q4": {
              "message": "Negativa: telefono tutto il giorno. Positiva: fare pause"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U16"
        },
        {
          "answers": {
            "q1": {
              "message": "Usare la tecnologia per imparare"
            },
            "q2": {
              "message": "Perdere tempo in cose inutili"
            },
            "q3": {
              "message": "Per avere tempo per le passioni"
            },
            "q4": {
              "message": "Negativa: stare ore su TikTok. Positiva: guardare video didattici"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U17"
        },
        {
          "answers": {
            "q1": {
              "message": "Non farsi condizionare dai social"
            },
            "q2": {
              "message": "Cercare sempre approvazione"
            },
            "q3": {
              "message": "Per essere sicuri di sé"
            },
            "q4": {
              "message": "Negativa: controllare i commenti. Positiva: limitare le notifiche"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U18"
        },
        {
          "answers": {
            "q1": {
              "message": "Che la tecnologia ti aiuta senza stressarti"
            },
            "q2": {
              "message": "Essere nervosi senza telefono"
            },
            "q3": {
              "message": "Per non diventare dipendenti"
            },
            "q4": {
              "message": "Negativa: notifiche appena svegli. Positiva: colazione senza cellulare"
            }
          },
          "message": "Appena tutti avranno risposto, discutete assieme delle vostre idee e opinioni e riflettete!",
          "obtainedCurrency": 15,
          "punteggio": "0",
          "user": "U19"
        }
      ]
    },
    "att2": {
      "attivazione": "2025/09/23 22:35",
      "isCompetitive": true,
      "path": "arg0/mod2/att2",
      "priority": 1,
      "risultati": [
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 5,
          "user": "U1"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 2,
          "user": "U2"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -1,
          "user": "U3"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -2,
          "user": "U4"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Oh no! Il tuo rapporto con la tecnologia lascia a desiderare: sapersi regolare è importante!",
          "obtainedCurrency": 10,
          "punteggio": -10,
          "user": "U5"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 1,
          "user": "U6"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -3,
          "user": "U7"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -4,
          "user": "U8"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 0,
          "user": "U9"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -2,
          "user": "U10"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 1,
          "user": "U11"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Oh no! Il tuo rapporto con la tecnologia lascia a desiderare: sapersi regolare è importante!",
          "obtainedCurrency": 10,
          "punteggio": -7,
          "user": "U12"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -3,
          "user": "U13"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 2,
          "user": "U14"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -1,
          "user": "U15"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Oh no! Il tuo rapporto con la tecnologia lascia a desiderare: sapersi regolare è importante!",
          "obtainedCurrency": 10,
          "punteggio": -6,
          "user": "U16"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -4,
          "user": "U17"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Complimenti! Hai un rapporto molto sano con la tecnologia: sai come e quando usarla!",
          "obtainedCurrency": 15,
          "punteggio": 0,
          "user": "U18"
        },
        {
          "answers": [
            "test"
          ],
          "message": "Bene ma non benissimo! Hai un rapporto discreto con la tecnologia: a volte sai regolarti!",
          "obtainedCurrency": 10,
          "punteggio": -2,
          "user": "U19"
        }
      ]
    },
    "att3": {
      "attivazione": "2025/09/23 22:36",
      "isCompetitive": false,
      "path": "arg0/mod3/att2",
      "priority": 1,
      "risultati": [
        {
          "foresta": [
            {
              "data": "2025/09/24 08:15:12",
              "timer": 25,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 09:02:33",
              "timer": 15,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 14:45:10",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 19:12:54",
              "timer": 20,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U1"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 10:05:44",
              "timer": 10,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 16:21:19",
              "timer": 35,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U2"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 07:58:01",
              "timer": 20,
              "tipoAlbero": "danneggiato"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U3"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 09:32:21",
              "timer": 40,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 12:14:03",
              "timer": 15,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 15:47:50",
              "timer": 25,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 20:10:15",
              "timer": 30,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 21:55:43",
              "timer": 10,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 22:40:11",
              "timer": 18,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U4"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 11:23:08",
              "timer": 12,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 17:02:41",
              "timer": 22,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 20:31:59",
              "timer": 35,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U5"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 08:10:30",
              "timer": 15,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 13:55:12",
              "timer": 25,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U6"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 09:20:44",
              "timer": 28,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 14:15:02",
              "timer": 45,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 19:40:27",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 21:02:11",
              "timer": 20,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 22:15:54",
              "timer": 12,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U7"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 07:40:00",
              "timer": 10,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U8"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 08:25:19",
              "timer": 20,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 11:33:22",
              "timer": 15,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 15:44:01",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 18:12:47",
              "timer": 18,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 20:55:16",
              "timer": 25,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 22:45:33",
              "timer": 35,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 23:50:10",
              "timer": 12,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U9"
        },
        {
          "obtainedCurrency": 15,
          "user": "U10"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 10:00:00",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 12:45:25",
              "timer": 20,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 15:55:48",
              "timer": 25,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 20:10:10",
              "timer": 18,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U11"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 09:15:34",
              "timer": 22,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 13:20:50",
              "timer": 40,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 16:44:22",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 19:59:45",
              "timer": 25,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 22:33:18",
              "timer": 15,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U12"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 08:10:00",
              "timer": 10,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 12:25:14",
              "timer": 20,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 18:32:40",
              "timer": 35,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U13"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 10:12:55",
              "timer": 25,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 15:22:33",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 20:30:10",
              "timer": 45,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 22:50:40",
              "timer": 12,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 23:40:05",
              "timer": 18,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U14"
        },
        {
          "obtainedCurrency": 15,
          "user": "U15"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 09:55:00",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 13:05:23",
              "timer": 15,
              "tipoAlbero": "danneggiato"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U16"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 11:40:50",
              "timer": 20,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 14:33:15",
              "timer": 25,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 19:20:47",
              "timer": 30,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 21:15:59",
              "timer": 12,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 23:05:12",
              "timer": 15,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 23:50:01",
              "timer": 10,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U17"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 08:50:40",
              "timer": 20,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 12:10:22",
              "timer": 18,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 16:33:33",
              "timer": 25,
              "tipoAlbero": "sano"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U18"
        },
        {
          "foresta": [
            {
              "data": "2025/09/24 09:00:10",
              "timer": 30,
              "tipoAlbero": "danneggiato"
            },
            {
              "data": "2025/09/24 14:42:28",
              "timer": 20,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 18:22:50",
              "timer": 40,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 21:48:03",
              "timer": 12,
              "tipoAlbero": "sano"
            },
            {
              "data": "2025/09/24 23:30:44",
              "timer": 15,
              "tipoAlbero": "danneggiato"
            }
          ],
          "obtainedCurrency": 15,
          "user": "U19"
        }
      ]
    },
    "hasSeenClassroomTutorial": true,
    "hasSeenPlanningTutorial": true
  }
});
    // Sostituisci il nodo utente demo con il contenuto del file di backup
    await set(ref(db, 'utenti/EK2do9cIiVZbNnhHaFRILonCPvj1'), {
  "avatarComprati": [
    0,
    1
  ],
  "badgeottenuti": [
    "nobadge"
  ],
  "classe": "class1",
  "cognome": "Rossi",
  "coverpic": "https://static.vecteezy.com/system/resources/previews/019/887/657/non_2x/simple-monochrome-lines-background-free-vector.jpg",
  "nome": "Mario",
  "propic": "https://cdn-icons-png.flaticon.com/512/4869/4869736.png",
  "punti": 20,
  "ruolo": "studente",
  "sfondiComprati": [
    0
  ],
  "tailored": "fantasy",
  "username": "mariorossi@mail.it"
});
    console.log('Dati demo ripristinati con successo!');
  } catch (error) {
    console.error('Errore nel ripristino dei dati demo:', error);
    throw error;
  }
}
