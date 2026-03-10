import { TouchableOpacity, Text, StyleSheet } from 'react-native';

function QuestionButton(props){
    const myColors = props.myColors;

    return (
        <TouchableOpacity style={{backgroundColor: myColors.primary, ...styles.questionButtonContainer}} onPress={() => props.action()}>
            <Text
                style={{color: myColors.onPrimary, ...styles.questionButtonText, flexWrap: 'wrap', width: '100%', textAlign: 'center', ...(props.textStyle || {})}}
                allowFontScaling={true}
                adjustsFontSizeToFit={true}
                numberOfLines={2}
            >
                {props.text}
            </Text>
        </TouchableOpacity>
    );
}

export default QuestionButton;

const styles = StyleSheet.create({
    questionButtonContainer: {
        margin: 20,
        padding: 10,
        borderRadius: 5
    },
    questionButtonText: {
        fontSize: 28
    }
});