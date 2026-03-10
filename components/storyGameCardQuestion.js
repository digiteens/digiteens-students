import { ImageBackground, Text, Pressable, View, StyleSheet } from "react-native";
import { LinearGradient } from 'expo-linear-gradient';

const IMAGES_MAP = {
    "storytelling/0msg.jpg": require('@/assets/images/storytelling/0msg.jpg'),
    "storytelling/0opt0img.jpg": require('@/assets/images/storytelling/0opt0img.jpg'),
    "storytelling/0opt1img.jpg": require('@/assets/images/storytelling/0opt1img.jpg'),
    "storytelling/1msg.jpg": require('@/assets/images/storytelling/1msg.jpg'),
    "storytelling/1opt0msg.jpg": require('@/assets/images/storytelling/1opt0msg.jpg'),
    "storytelling/1opt1msg.jpg": require('@/assets/images/storytelling/1opt1msg.jpg'),
    "storytelling/1post.jpg": require('@/assets/images/storytelling/1post.jpg'),
    "storytelling/2img.jpg": require('@/assets/images/storytelling/2img.jpg'),
    "storytelling/2opt0img.jpg": require('@/assets/images/storytelling/2opt0img.jpg'),
    "storytelling/2opt0post.jpg": require('@/assets/images/storytelling/2opt0post.jpg'),
    "storytelling/2opt1img.jpg": require('@/assets/images/storytelling/2opt1img.jpg'),
    "storytelling/3img.jpg": require('@/assets/images/storytelling/3img.jpg'),
    "storytelling/3opt0img.jpg": require('@/assets/images/storytelling/3opt0img.jpg'),
    "storytelling/3opt1img.jpg": require('@/assets/images/storytelling/3opt1img.jpg'),
    "storytelling/4img.png": require('@/assets/images/storytelling/4img.jpg'),
    "storytelling/4opt0img.jpg": require('@/assets/images/storytelling/4opt0img.jpg'),
    "storytelling/4opt1post.jpg": require('@/assets/images/storytelling/4opt1post.jpg'),
    "storytelling/4opt1img.jpg": require('@/assets/images/storytelling/4opt1img.jpg'),
    "storytelling/4opt2img.jpg": require('@/assets/images/storytelling/4opt2img.jpg'),
    "storytelling/4opt2post.jpg": require('@/assets/images/storytelling/4opt2post.jpg'),
    "storytelling/5opt0img.jpg": require('@/assets/images/storytelling/5opt0img.jpg'),
    "storytelling/5opt1img.jpg": require('@/assets/images/storytelling/5opt1img.jpg'),
    "storytelling/5img.jpg": require('@/assets/images/storytelling/5img.jpg'),
    "storytelling/6img.jpg": require('@/assets/images/storytelling/6img.jpg'),
    "storytelling/7img.jpg": require('@/assets/images/storytelling/7img.jpg'),
    "storytelling/8img.jpg": require('@/assets/images/storytelling/8img.jpg'),
};

function StoryGameCardQuestion(props) {
    // Funzione per convertire un URL Firebase Storage in formato valido (slash codificati)

    function getImagePath(imgName) {
        if (!imgName || typeof imgName !== 'string') return null;

        // Cerchiamo l'immagine nella mappa usando il nome del file
        return IMAGES_MAP[imgName.trim()] || null;
    }

    const rawImg = typeof props.img === 'string' ? props.img.trim() : '';

    // Ora 'imageSource' conterrà il riferimento statico corretto
    const imageSource = getImagePath(rawImg);

    return (
        <Pressable onPress={() => props.action(props.msg, props.msgImg, props.msgSound, props.msgVibr, props.next, props.score)} style={styles.storyGameCardsContainer}>
            <ImageBackground
                source={imageSource}
                style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
                imageStyle={{ opacity: 0.7 }}
                onError={e => {
                    console.log('Errore caricamento immagine:', path, e.nativeEvent);
                }}
            >
                <View style={{ width: '100%' }}>
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)', 'rgba(0,0,0,0.8)', 'rgba(0,0,0,0.7)', 'transparent']}>
                        <Text style={{ fontSize: props.smallText ? 20 : 30, color: 'white', margin: 10, alignSelf: "center" }} allowFontScaling={true} adjustsFontSizeToFit={true}>{props.text}</Text>
                    </LinearGradient>
                </View>
            </ImageBackground>
        </Pressable>
    );
}

export default StoryGameCardQuestion;

const styles = StyleSheet.create({
    storyGameCardsContainer: {
        flex: 1,
        marginVertical: 10,
        marginHorizontal: 20,
        borderRadius: 15,
        overflow: 'hidden',
    },
    storyGameQuestionText: {
        fontSize: 30,
        textAlign: 'center',
        margin: 10
    }
});
