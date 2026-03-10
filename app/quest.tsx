import React, { useState } from 'react';
import { Text } from "react-native";

import { Colors } from '@/constants/Colors';

import QuestionCard from '../components/QuestionCard';
import IntroTextCard from '../components/IntroTextCard';
import ResultCard from '../components/ResultCard';

import { saveTailored } from '@/firebase/firebaseConfig';
import { useSession } from '@/context/ctx';
import { router } from 'expo-router';

// Type definitions
interface Opzione {
  score: number;
  testo: string;
}

interface Domanda {
  opzioni: Opzione[];
  testo: string;
  tipo: string;
}

interface Risultato {
  maxscore: number;
  message: string;
  minscore: number;
  punti: number;
}

type DomandaOrRisultato = Domanda | Risultato;

interface Questionario {
  domande: DomandaOrRisultato[];
  introText: string;
  numQuestions: number;
  tipo: string;
  id: string;
}

interface ColorScheme {
  [key: string]: string;
}

interface QuestionarioInizialeProps {
  myColors: ColorScheme;
  activity: Questionario;
}

type ViewState = 'intro' | 'question' | 'final';

const questionario: Questionario = {
  domande: [
    {
      opzioni: [
        {
          score: 5,
          testo: "Un drago saggio"
        },
        {
          score: -5,
          testo: "Un robot iper-intelligente"
        },
        {
          score: 3,
          testo: "Un elfo astuto"
        },
        {
          score: -3,
          testo: "Un alieno esploratore"
        }
      ],
      testo: "Se potessi scegliere un compagno di avventure, chi sarebbe?",
      tipo: "chiusa"
    },
    {
      opzioni: [
        {
          score: 5,
          testo: "Un cavallo leggendario"
        },
        {
          score: -5,
          testo: "Una navicella spaziale"
        },
        {
          score: 3,
          testo: "Un carro trainato da creature magiche"
        },
        {
          score: -3,
          testo: "Un hovercraft ipertecnologico"
        }
      ],
      testo: "Quale sarebbe il tuo mezzo di trasporto ideale?",
      tipo: "chiusa"
    },
    {
      opzioni: [
        {
          score: 5,
          testo: "In un castello pieno di segreti"
        },
        {
          score: -5,
          testo: "Su una stazione spaziale orbitante"
        },
        {
          score: 3,
          testo: "In una foresta incantata"
        },
        {
          score: -3,
          testo: "In una città tecnologica futuristica"
        }
      ],
      testo: "Dove ti immagini mentre affronti un'avventura?",
      tipo: "chiusa"
    },
    {
      opzioni: [
        {
          score: 5,
          testo: "Una spada incantata"
        },
        {
          score: -5,
          testo: "Un blaster laser"
        },
        {
          score: 3,
          testo: "Un bastone magico"
        },
        {
          score: -3,
          testo: "Un gadget ipertecnologico"
        }
      ],
      testo: "Quale arma ti dà più sicurezza?",
      tipo: "chiusa"
    },
    {
      opzioni: [
        {
          score: 5,
          testo: "Un'epica battaglia per salvare il regno"
        },
        {
          score: -5,
          testo: "Una ribellione contro un impero galattico"
        },
        {
          score: 3,
          testo: "Una missione per trovare un artefatto magico"
        },
        {
          score: -3,
          testo: "Una scoperta scientifica che cambierà il mondo"
        }
      ],
      testo: "Quale storia ti affascina di più?",
      tipo: "chiusa"
    },
    {
      maxscore: 25,
      message: "Adesso siamo pronti per galoppare all'avventura!\nAbra cadabra, andiamo!",
      minscore: 0,
      punti: 1
    },
    {
      maxscore: -1,
      message: "3. 2. 1. Decolla la spedizione!\nHai fatto scorta di provviste, giusto?",
      minscore: -25,
      punti: 0
    }
  ],
  introText: "Prima di cominciare, conosciamoci un po' meglio!\n\nRispondi alle prossime domande per farci capire che tipo sei.\n\nNon pensarci troppo e fatti guidare dall'istinto!",
  numQuestions: 5,
  tipo: "questionario",
  id: "questionarioIniziale"
};

function QuestIniz(): React.JSX.Element {
  const { mode } = useSession();
  const myColors: ColorScheme = mode === false ? Colors.light.colors : Colors.dark.colors;

  return (
    <QuestionarioIniziale myColors={myColors} activity={questionario} />
  );
}

function QuestionarioIniziale({ myColors, activity }: QuestionarioInizialeProps): React.JSX.Element | null {
  const { user, setUser } = useSession();
  const introText: string = activity.introText;
  const numQuestions: number = activity.numQuestions;
  const activityObj: DomandaOrRisultato[] = activity.domande;

  const [step, setStep] = useState<number>(0);
  const [view, setView] = useState<ViewState>('intro');
  const [score, setScore] = useState<number>(0);

  const nextQuestion = (myScore: number = 0): void => {
    setScore(prevScore => prevScore + myScore);
    setStep(prevStep => prevStep + 1);

    if (step === numQuestions - 1) {
      setView('final');
    }
  };

  const saveResult = async (): Promise<void> => {
    if (!user) return;

    try {
      const currentResult = activityObj[step] as Risultato;
      const tailoredValue = currentResult.punti === 1 ? 'fantasy' : 'scifi';
      await saveTailored(user.id, tailoredValue);
      setStep(0);
      setView('intro');
      setScore(0);
      setUser({
        ...user,
        tailored: tailoredValue,
        avatarComprati: [0, 1],
        coverpic: "https://static.vecteezy.com/system/resources/previews/019/887/657/non_2x/simple-monochrome-lines-background-free-vector.jpg",
        propic: "https://cdn-icons-png.flaticon.com/512/4869/4869736.png",
        punti: 0,
        sfondiComprati: [0]
      });
      router.replace('/(app)');
    } catch (error) {
      console.error("Error saving data:", error);
    }
  };

  switch (view) {
    case 'intro':
      return (
        <IntroTextCard action={() => setView('question')} myColors={myColors} text={introText} />
      );
    case 'question':
      return (
        <QuestionCard question={{...activityObj[step], id: step, numQuestions: numQuestions}} myColors={myColors} action={nextQuestion} setAnswers={() => 0} />
      );
    case 'final': {
      const currentResult = activityObj[step] as Risultato;
      if (score > currentResult.maxscore) {
        return (<Text>ERROR</Text>);
      } else if (score < currentResult.minscore) {
        setStep(prevStep => prevStep + 1);
      }
      return (
        <ResultCard action={saveResult} message={currentResult.message} myColors={myColors} />
      );
    }
    default:
      return null;
  }
}

export default QuestIniz;
