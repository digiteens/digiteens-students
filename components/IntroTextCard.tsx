import { SafeAreaView } from 'react-native-safe-area-context';

import { ButtonDuo, ButtonTypeDuo } from './uiElements/ButtonDuo';
import QuestionComponent from './uiElements/questionComponent';
import { useStyles } from '@/constants/Styles';

function IntroTextCard(props: any) {
    const duoStyles = useStyles();

    return (
        <SafeAreaView style={[duoStyles.container, { paddingBottom: 200 }]}>
            <QuestionComponent question={props.text} />
            <ButtonDuo onPress={props.action} title="Avanti" type={ButtonTypeDuo.PRIMARY} />
        </SafeAreaView>
    );
}

export default IntroTextCard;
