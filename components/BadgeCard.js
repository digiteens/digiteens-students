import { View, Text, Image, StyleSheet, Dimensions, Platform } from "react-native";
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useStyles } from "@/constants/Styles";

const screenWidth = Dimensions.get('window').width;

function BadgeCard(props) {
    const myColors = props.myColors;
    const duoStyles = useStyles();
    const isObtained = props.obtained;
    const isSecret = props.segreto && !props.obtained;

    if (isSecret) {
        return (
            <View style={[
                styles.cardContainer,
                {
                    backgroundColor: props.mode
                        ? 'rgba(255, 255, 255, 0.05)'
                        : 'rgba(0, 0, 0, 0.03)',
                    borderColor: props.mode
                        ? 'rgba(255, 255, 255, 0.1)'
                        : 'rgba(0, 0, 0, 0.1)',
                }
            ]}>
                <View style={[
                    styles.badgeIconContainer,
                    styles.badgeIconContainerLocked,
                    {
                        backgroundColor: props.mode
                            ? 'rgba(255, 255, 255, 0.08)'
                            : 'rgba(0, 0, 0, 0.05)',
                    }
                ]}>
                    <View style={styles.lockIconContainer}>
                        <FontAwesome
                            name="lock"
                            size={screenWidth * 0.08}
                            color={props.mode ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)'}
                        />
                    </View>
                </View>
                <View style={styles.badgeContent}>
                    <Text style={[
                        styles.badgeTitle,
                        { color: props.mode ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)' }
                    ]}>
                        ???
                    </Text>
                    <Text style={[
                        styles.badgeDescription,
                        { color: props.mode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)' }
                    ]}>
                        Obiettivo misterioso, completalo per scoprire di cosa si tratta!
                    </Text>
                </View>
            </View>
        );
    }
    else {
        return (
            <View style={[
                styles.cardContainer,
                isObtained ? styles.cardContainerObtained : styles.cardContainerLocked,
                {
                    backgroundColor: isObtained
                        ? (props.mode ? 'rgba(76, 175, 80, 0.15)' : 'rgba(76, 175, 80, 0.08)')
                        : (props.mode ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'),
                    borderColor: isObtained
                        ? (props.mode ? 'rgba(76, 175, 80, 0.3)' : 'rgba(76, 175, 80, 0.2)')
                        : (props.mode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'),
                }
            ]}>
                <View style={[
                    styles.badgeIconContainer,
                    isObtained ? styles.badgeIconContainerObtained : styles.badgeIconContainerLocked,
                    {
                        backgroundColor: isObtained
                            ? (props.mode ? 'rgba(76, 175, 80, 0.2)' : 'rgba(76, 175, 80, 0.15)')
                            : (props.mode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)'),
                    }
                ]}>
                    <Image
                        style={[
                            styles.badgeIcon,
                            !isObtained && { tintColor: props.mode ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)' }
                        ]}
                        source={{ uri: isObtained ? props.icon : props.iconBW }}
                    />
                    {isObtained && (
                        <View style={styles.checkmarkBadge}>
                            <FontAwesome
                                name="check-circle"
                                size={screenWidth * 0.06}
                                color={props.mode ? '#4CAF50' : '#66BB6A'}
                            />
                        </View>
                    )}
                </View>
                <View style={styles.badgeContent}>
                    <View style={styles.badgeHeader}>
                        <Text style={[
                            styles.badgeTitle,
                            {
                                color: isObtained
                                    ? (props.mode ? '#FFFFFF' : '#1A1A1A')
                                    : (props.mode ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)')
                            }
                        ]}>
                            {props.title}
                        </Text>
                        {isObtained && (
                            <View style={styles.obtainedBadge}>
                                <FontAwesome
                                    name="check"
                                    size={10}
                                    color={props.mode ? '#4CAF50' : '#66BB6A'}
                                />
                                <Text style={[
                                    styles.obtainedText,
                                    { color: props.mode ? '#4CAF50' : '#66BB6A' }
                                ]}>
                                    Ottenuto
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={[
                        styles.badgeDescription,
                        {
                            color: isObtained
                                ? (props.mode ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.7)')
                                : (props.mode ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)')
                        }
                    ]}
                    allowFontScaling={true}
                    adjustsFontSizeToFit={true}
                    numberOfLines={3}
                    >
                        {isObtained ? props.description : props.requisito}
                    </Text>
                </View>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    cardContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: screenWidth * 0.04,
        marginVertical: screenWidth * 0.025,
        padding: screenWidth * 0.04,
        borderRadius: 16,
        borderWidth: 1.5,
        shadowColor: Platform.OS === 'android' ? 'transparent' : '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 4,
        elevation: Platform.OS === 'android' ? 3 : 3,
    },
    cardContainerObtained: {
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: Platform.OS === 'android' ? 0 : 5,
    },
    cardContainerLocked: {
        shadowOpacity: Platform.OS === 'android' ? 0.00 : 0.05,
    },
    badgeIconContainer: {
        width: screenWidth * 0.18,
        height: screenWidth * 0.18,
        borderRadius: screenWidth * 0.09,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: screenWidth * 0.04,
        borderWidth: 2,
        position: 'relative',
    },
    badgeIconContainerObtained: {
        borderColor: 'rgba(76, 175, 80, 0.4)',
    },
    badgeIconContainerLocked: {
        borderColor: 'rgba(128, 128, 128, 0.2)',
    },
    badgeIcon: {
        width: screenWidth * 0.12,
        height: screenWidth * 0.12,
        resizeMode: 'contain',
    },
    checkmarkBadge: {
        position: 'absolute',
        bottom: -2,
        right: -2,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: screenWidth * 0.03,
        padding: 2,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 1,
        },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 3,
    },
    lockIconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    badgeContent: {
        flex: 1,
        justifyContent: 'center',
    },
    badgeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: screenWidth * 0.015,
    },
    badgeTitle: {
        fontSize: 18,
        fontWeight: '700',
        flex: 1,
        marginRight: screenWidth * 0.02,
    },
    obtainedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(76, 175, 80, 0.15)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    obtainedText: {
        fontSize: 10,
        fontWeight: '600',
        marginLeft: 4,
    },
    badgeDescription: {
        fontSize: 13,
        lineHeight: 18,
        fontWeight: '400',
    },
});

export default BadgeCard;
