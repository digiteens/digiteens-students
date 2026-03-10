import React, { useState, useEffect } from "react";
import { listenToMessages } from "../firebase/firebaseConfig";
import { View, Text } from "react-native";

const MessagesPage = () => {
  const [lista, setLista] = useState("TerminiImeresePalmeri1A"); // Lista selezionata
  const [messages, setMessages] = useState([]); // Messaggi ricevuti

  useEffect(() => {
    if (!lista) return;

    // Ascolta i messaggi della lista selezionata
    const unsubscribe = listenToMessages(lista, setMessages);

    // Cleanup quando si cambia lista o si esce dalla pagina
    return () => unsubscribe && unsubscribe();
  }, [lista]);

  return (
    <View>
      <Text>Messaggi:</Text>
      {messages.map((msg, index) => {
        return(
          <View key={index}><Text>{msg.message.testo}</Text></View>
        );
      })}
    </View>
  );
};

export default MessagesPage;
