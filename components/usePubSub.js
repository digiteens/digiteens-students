import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { db } from "./firebaseConfig";

const usePubSub = (listName) => {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!listName) return; // Se non c'è una lista selezionata, non fare nulla

    const messagesRef = ref(db, `pubsub/${listName}/messages`);

    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const messageList = Object.values(data).sort((a, b) => a.timestamp - b.timestamp);
        setMessages(messageList);
      } else {
        setMessages([]);
      }
    });

    return () => unsubscribe();
  }, [listName]);

  return messages;
};

export default usePubSub;
