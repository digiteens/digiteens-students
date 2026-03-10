import { View, Text, Image, StyleSheet, Dimensions } from "react-native";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useStyles } from "@/constants/Styles";

const screenWidth = Dimensions.get('window').width;

function BadgeCard(props) {
    const myColors = props.myColors;
    const duoStyles = useStyles();
    if (props.segreto && !props.obtained) {
        return (
            <View style={{ borderColor: myColors.onSecondary, backgroundColor: duoStyles.disabledButton.backgroundColor, ...duoStyles.glassContainer }}>
                <View style={styles.badgeTextual}>
                    <Text style={{ color: myColors.onPrimary, ...styles.badgeTitle }}>???</Text>
                    <Text style={{ color: myColors.onPrimary, ...styles.badgeDescription }}>Obiettivo misterioso, completalo per scoprire di cosa si tratta!</Text>
                </View>
                <Image style={{ tintColor: props.mode ? 'white' : 'black', ...styles.badgeIcon, opacity: props.obtained ? 1 : 0.6 }} source={{ uri: "https://cdn-icons-png.flaticon.com/512/12366/12366722.png" }} />

            </View>
        );
    }
    else {
        return (
            <View style={{ borderColor: myColors.onSecondary, ...duoStyles.glassContainer }}>

                <View style={[styles.badgeTextual, props.obtained ? {} : { opacity: 0.6 }]}>
                    <Text style={{ color: myColors.onPrimary, ...styles.badgeTitle }}>{props.title}</Text>
                    <Text style={{ color: myColors.onPrimary, ...styles.badgeDescription }} allowFontScaling={true} adjustsFontSizeToFit={true}>{props.obtained ? props.description : props.requisito}</Text>
                    {props.obtained && <Text style={{ color: myColors.primary, ...styles.badgeObtained }}>
                        <FontAwesome size={10} name="check" color={myColors.primary} />
                        &nbsp;Ottenuto!
                    </Text>}
                </View>
                <Image
                    style={{
                        ...styles.badgeIcon,
                        tintColor: props.obtained ? undefined : (props.mode ? 'white' : 'black'),
                        opacity: props.obtained ? 1 : 0.6
                    }}
                    source={{ uri: props.obtained ? props.icon : props.iconBW }}
                />
            </View>
        );
    }
}

const styles = StyleSheet.create({
    badgeIcon: {
        width: screenWidth * 0.2,
        height: screenWidth * 0.2,
        margin: screenWidth * 0.05,
    },
    badgeTextual: {
        flex: 1,
        margin: screenWidth * 0.05,
    },
    badgeTitle: {
        fontSize: 20,
        fontWeight: 500
    },
    badgeDescription: {
        fontSize: 12
    },
    badgeObtained: {
        fontSize: 10
    }
});

export default BadgeCard;
