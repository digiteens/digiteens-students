import { View, Text, StyleSheet } from 'react-native';

import CurrencyLogo from './CurrencyLogo';
import QuestionComponent from './uiElements/questionComponent';
import { ButtonDuo } from './uiElements/ButtonDuo';

function ResultCard (props) {
    const myColors = props.myColors;

    return(
        <View style={{backgroundColor: myColors.background, ...styles.resultCardContainer}}>
            <QuestionComponent question={props.message} />

            {props.punti && props.punti !== 0 && !props.hideCurrency && (
                <Text
                    style={{ color: myColors.onPrimary, ...styles.resultCardText, flexWrap: 'wrap', width: '100%'}}
                    allowFontScaling={true}
                    adjustsFontSizeToFit={true}
                    numberOfLines={3}
                >
                    {'\nHai ottenuto ' + props.punti} <CurrencyLogo dim={30}/>{'!'}
                </Text>
            )}
            <ButtonDuo onPress={props.action} title='Fine' type={ButtonDuo.PRIMARY} />
        </View>
    );
}

export default ResultCard;

const styles = StyleSheet.create({
    resultCardContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
    },
    resultCardText: {
        textAlign: 'center',
        fontSize: 30
    }
});