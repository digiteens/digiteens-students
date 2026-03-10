import { Text, Image, StyleSheet, Dimensions, ImageBackground, View } from "react-native";

const screenWidth = Dimensions.get('window').width;

function StudentCard (props){
    const myColors = props.myColors;
    const duoColors = props.duoColors;
    const cardWidth = props.cardWidth || screenWidth * 0.3;
    const cardHeight = cardWidth * 1.1; // Slightly taller for better proportions
    const propicSize = cardWidth * 0.4; // Proportional to card size

    const coverHeight = cardHeight * 0.6;
    const greenBorderColor = duoColors?.stepNotCompletedIconBorderGreen || myColors.primary + '20';

    return(
        <View style={[
            styles.studentCardContainer,
            {
                width: cardWidth,
                height: cardHeight,
                backgroundColor: myColors.surface,
                borderColor: duoColors.stepNotCompletedIconBorder,
                shadowColor: myColors.onPrimary,
            }
        ]}>
            <ImageBackground
                style={[styles.coverImage, { width: cardWidth, height: coverHeight }]}
                source={{uri: props.cover}}
                resizeMode="cover"
            >
                <View style={styles.overlay} />
            </ImageBackground>

            {/* Profile picture positioned to overlap cover image */}
            <View style={[styles.propicContainer, {
                backgroundColor: myColors.surface,
                borderColor: duoColors.stepNotCompletedIconBorder,
                width: propicSize,
                height: propicSize,
                borderRadius: propicSize / 2,
                top: coverHeight - propicSize / 0.8,
            }]}>
                <Image
                    source={{uri: props.propic}}
                    style={[styles.studentCardPropic, {
                        width: propicSize * 0.85,
                        height: propicSize * 0.85,
                        borderRadius: (propicSize * 0.85) / 2,
                    }]}
                />
            </View>

            {/* Text content below */}
            <View style={styles.contentContainer}>
                <View style={styles.textContainer}>
                    <Text
                        style={[styles.studentCardText, { color: myColors.onPrimary}]}
                        allowFontScaling={true}
                        adjustsFontSizeToFit={true}
                        numberOfLines={2}
                    >
                        {props.nome}{'\u00A0'}{props.cognome}
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    studentCardContainer: {
        borderRadius: 20,
        overflow: 'hidden',
        borderWidth: 1.5,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 6,
    },
    coverImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.2)',
    },
    contentContainer: {
        alignItems: 'center',
        justifyContent: 'flex-end',
        paddingBottom: 12,
        paddingTop: 8,
        flex: 1,
    },
    propicContainer: {
        position: 'absolute',
        alignSelf: 'center',
        borderWidth: 3,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
        zIndex: 10,
    },
    studentCardPropic: {
        resizeMode: 'cover',
    },
    textContainer: {
        paddingHorizontal: 8,
        width: '100%',
        paddiingTop:10,
        alignItems: 'center',
        height: '25%',
    },
    studentCardText: {
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.3,
        lineHeight: 18,
    }
});

export default StudentCard;
