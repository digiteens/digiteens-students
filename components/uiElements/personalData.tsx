
import { StyleSheet, Text, View, Dimensions, ScrollView, Platform } from "react-native";
import { Colors } from '@/constants/Colors';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useSession } from '@/context/ctx';
import React from "react";

const screenWidth = Dimensions.get('window').width;

// Style constants for better organization
const STYLE_CONSTANTS = {
    colors: {
        cardBackground: 'rgba(255, 255, 255, 0.8)',
        cardBorder: 'rgba(0, 0, 0, 0.08)',
        fieldBackground: 'rgba(255, 255, 255, 0.5)',
        iconBackground: 'rgba(206, 130, 255, 0.1)',
        iconColor: 'rgb(206, 130, 255)',
        headerIconBackground: 'rgba(206, 130, 255, 0.15)',
        headerIconColor: 'rgb(206, 130, 255)',
        classIconBackground: 'rgba(28, 176, 246, 0.15)',
        classIconColor: '#1CB0F6',
        textPrimary: '#1A1A1A',
        textSecondary: 'rgba(0, 0, 0, 0.6)',
        borderAccent: 'rgba(206, 130, 255, 0.2)',
    },
    spacing: {
        cardPadding: screenWidth * 0.05,
        cardMargin: screenWidth * 0.04,
        fieldPadding: screenWidth * 0.035,
        fieldMargin: screenWidth * 0.015,
        iconMargin: screenWidth * 0.025,
    },
    sizes: {
        iconSize: 16,
        headerIconSize: 20,
        iconContainer: 32,
        headerIconContainer: 40,
    },
};

// Componente helper per visualizzare un singolo campo con icona
type DataFieldProps = {
    label: string;
    value: string;
    iconName: React.ComponentProps<typeof FontAwesome>['name'];
    iconColor?: string;
    iconBackground?: string;
};

const DataField = ({ label, value, iconName, iconColor, iconBackground }: DataFieldProps) => (
    <View style={[styles.dataField, { backgroundColor: STYLE_CONSTANTS.colors.fieldBackground }]}>
        <View style={styles.dataFieldLeft}>
            <View style={[
                styles.iconContainer,
                { backgroundColor: iconBackground || STYLE_CONSTANTS.colors.iconBackground }
            ]}>
                <FontAwesome
                    name={iconName}
                    size={STYLE_CONSTANTS.sizes.iconSize}
                    color={iconColor || STYLE_CONSTANTS.colors.iconColor}
                />
            </View>
            <Text style={[styles.dataLabel, { color: STYLE_CONSTANTS.colors.textSecondary }]}>
                {label}
            </Text>
        </View>
        <Text
            style={[styles.dataValue, { color: STYLE_CONSTANTS.colors.textPrimary }]}
            allowFontScaling={true}
            adjustsFontSizeToFit={true}
            numberOfLines={2}
        >
            {value}
        </Text>
    </View>
);

export default function PersonalData() {
    const { user, classe } = useSession();

    return (
        <ScrollView
            contentContainerStyle={styles.pageCover}
            showsVerticalScrollIndicator={false}
        >
            {/* Card principale per le informazioni utente */}
            <View style={[styles.dataCard, styles.cardProfile]}>
                <View style={styles.cardHeader}>
                    <View style={[styles.headerIconContainer, styles.headerIconProfile]}>
                        <FontAwesome
                            name="user"
                            size={STYLE_CONSTANTS.sizes.headerIconSize}
                            color={STYLE_CONSTANTS.colors.headerIconColor}
                        />
                    </View>
                    <Text style={styles.cardHeaderTitle}>
                        Il tuo profilo
                    </Text>
                </View>

                <DataField
                    label="Email"
                    value={user?.username || ''}
                    iconName="envelope"
                />
            </View>

            {/* Card per le informazioni classe */}
            {(classe?.scuola || classe?.nome || classe?.citta) && (
                <View style={[styles.dataCard, styles.cardClass]}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.headerIconContainer, styles.headerIconClass]}>
                            <FontAwesome
                                name="graduation-cap"
                                size={STYLE_CONSTANTS.sizes.headerIconSize}
                                color={STYLE_CONSTANTS.colors.iconColor}
                            />
                        </View>
                        <Text style={styles.cardHeaderTitle}>
                            Informazioni Classe
                        </Text>
                    </View>

                    {classe?.scuola && (
                        <DataField
                            label="Istituto"
                            value={classe.scuola}
                            iconName="university"
                        />
                    )}
                    {classe?.nome && (
                        <DataField
                            label="Classe"
                            value={classe.nome}
                            iconName="users"
                        />
                    )}
                    {classe?.citta && (
                        <DataField
                            label="Città"
                            value={classe.citta}
                            iconName="map-marker"
                        />
                    )}
                </View>
            )}

            {/* Pulsante di Azione */}

        </ScrollView>
    );
}



const styles = StyleSheet.create({
    // Layout Styles
    pageCover: {
        flexGrow: 1,
        alignItems: "center",
        paddingTop: screenWidth * 0.05,
        paddingBottom: Platform.OS === 'android' ? screenWidth * 0.3 : screenWidth * 0.1,
        paddingHorizontal: screenWidth * 0.04,

    },

    buttonContainer: {
        width: "100%",
       // marginTop: screenWidth * 0.02,
    },

    // Card Styles
    dataCard: {
        width: "100%",
        borderRadius: 16,
        padding: STYLE_CONSTANTS.spacing.cardPadding,
        borderWidth: 1.5,
        marginBottom: STYLE_CONSTANTS.spacing.cardMargin,
        backgroundColor: STYLE_CONSTANTS.colors.cardBackground,
        borderColor: STYLE_CONSTANTS.colors.cardBorder,
        shadowColor: Platform.OS === 'android' ? 'transparent' : '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: Platform.OS === 'android' ? 0 : 0.1,
        shadowRadius: 6,
        elevation: Platform.OS === 'android' ? 0 : 4,
    },

    cardProfile: {
        // Profile card specific styles if needed
    },

    cardClass: {
        // Class card specific styles if needed
    },

    // Header Styles
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: STYLE_CONSTANTS.spacing.cardMargin,
        paddingBottom: screenWidth * 0.03,
        borderBottomWidth: 1.5,
        borderBottomColor: STYLE_CONSTANTS.colors.borderAccent,
    },

    cardHeaderTitle: {
        fontSize: 20,
        fontWeight: '700',
        letterSpacing: 0.3,
        color: STYLE_CONSTANTS.colors.textPrimary,
    },

    headerIconContainer: {
        width: STYLE_CONSTANTS.sizes.headerIconContainer,
        height: STYLE_CONSTANTS.sizes.headerIconContainer,
        borderRadius: STYLE_CONSTANTS.sizes.headerIconContainer / 2,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: screenWidth * 0.03,
    },

    headerIconProfile: {
        backgroundColor: STYLE_CONSTANTS.colors.headerIconBackground,
    },

    headerIconClass: {
        backgroundColor: STYLE_CONSTANTS.colors.iconBackground,
    },

    // Data Field Styles
    dataField: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: STYLE_CONSTANTS.spacing.fieldPadding,
        paddingHorizontal: screenWidth * 0.03,
        marginVertical: STYLE_CONSTANTS.spacing.fieldMargin,
        borderRadius: 12,
        minHeight: 50,
    },

    dataFieldLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: screenWidth * 0.03,
    },

    iconContainer: {
        width: STYLE_CONSTANTS.sizes.iconContainer,
        height: STYLE_CONSTANTS.sizes.iconContainer,
        borderRadius: STYLE_CONSTANTS.sizes.iconContainer / 2,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: STYLE_CONSTANTS.spacing.iconMargin,
    },

    // Typography Styles
    dataLabel: {
        fontSize: 15,
        fontWeight: '600',
        flex: 1,
    },

    dataValue: {
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'right',
        flex: 1.5,
        flexWrap: 'wrap',
    },
});
