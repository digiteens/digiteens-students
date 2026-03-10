import { useStyles } from '@/constants/Styles';
import React from 'react';
import { Platform, StyleSheet, Text, UIManager, View } from 'react-native';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}


type TrackingStatusProps = {
    totalSteps: number;
    currentStep: number;
};

export default function TrackingStatus({ totalSteps, currentStep }: TrackingStatusProps) {
    const numeroMicroObiettivi = 1;
    const duoStyles = useStyles();


    var stepss = [];
    for (let i = 0; i <= totalSteps +1; i++) {
        stepss.push(`${(i) * numeroMicroObiettivi}`);
    }

    var currentValue = currentStep +1;

    var stepValues = stepss.map(s => parseInt(s) || 0);


    return (


        <View style={GPTstyles.container}>
            {stepss.map((step, index) => {
                const thisValue = stepValues[index];
                const nextValue = stepValues[index + 1];

                // Calcolo riempimento della linea
                let lineFillPercent = 0;
                if (nextValue !== undefined) {
                    if (currentValue >= nextValue) {
                        lineFillPercent = 100; // linea piena
                    } else if (currentValue > thisValue) {
                        lineFillPercent =
                            ((currentValue - thisValue) / (nextValue - thisValue)) * 100;
                    }
                }

                return (
                    <React.Fragment key={index}>
                        {/* Cerchio */}
                        <View
                            style={[
                                GPTstyles.circle,
                                currentValue >= thisValue
                                    ? GPTstyles.activeCircle
                                    : { backgroundColor: duoStyles.disabledButton.backgroundColor },
                            ]}
                        >
                            <Text style={GPTstyles.stepText}>{step}</Text>
                        </View>

                        {/* Linea (se non è l'ultimo step) */}
                        {index < stepss.length - 1 && (
                            <View style={{ flex: 1, height: 4, backgroundColor: duoStyles.disabledButton.backgroundColor }}>
                                <View
                                    style={{
                                        height: 4,
                                        backgroundColor: GPTstyles.activeCircle.backgroundColor,
                                        width: `${lineFillPercent}%`
                                    }}
                                />
                            </View>
                        )}
                    </React.Fragment>
                );
            })}
        </View>

    )
}



const GPTstyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10
    },
    circle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activeCircle: {
        backgroundColor: '#cd82ffe1',
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },

    stepText: {
        color: '#fff',
        fontSize: 10,
    },
    line: {
        height: 4,
        flex: 1,
    },
    inactiveLine: {
        backgroundColor: '#ccc',
    },
});