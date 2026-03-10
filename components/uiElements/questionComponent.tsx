import { useSession } from "@/context/ctx";
import { View, Text, StyleSheet, Image } from "react-native";


export default function QuestionComponent({ question }: { question: string }) {
    const { user } = useSession();
    return (
        <View style={{ alignItems: 'center' }}>
            <Image style={style.image} source={{ uri: user?.propic }} />
            <View style={style.questionComponent}>
                <Text style={style.questionText}>{question}</Text>
            </View >
        </View>
    );
}

const style = StyleSheet.create({

    questionComponent: {
        fontSize: 18,
        fontWeight: 'bold',
        borderWidth: 1,
        padding: 20,
        borderRadius: 8,
        marginBottom: 20,
        marginHorizontal: 10,
        backgroundColor: '#cd82ff60',
        borderColor: '#a568cc70',
    },
    image: {
        width: 100,
        height: 100,
    },
    questionText: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#313131',
    },

});