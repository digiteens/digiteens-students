import { TouchableOpacity, Text, Dimensions, View } from "react-native";
import { useStyles } from "@/constants/Styles";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import DropDownPicker from "react-native-dropdown-picker";
import { Dispatch, SetStateAction, useState } from "react";
import FontAwesome from "@expo/vector-icons/FontAwesome";
type ButtonTypes =  'primary' | 'success' | 'disabled' | 'stepCompleted' | 'stepNotCompleted' | 'stepNotCompletedGreen' | 'stepNotStarted';
import { StyleSheet, StyleProp, ViewStyle } from "react-native";

export const ButtonTypeDuo = {
    PRIMARY: 'primary' as ButtonTypes,
    SUCCESS: 'success' as ButtonTypes,
    DISABLED: 'disabled' as ButtonTypes,
    STEP_COMPLETED: 'stepCompleted' as ButtonTypes,
    STEP_NOT_COMPLETED: 'stepNotCompleted' as ButtonTypes,
    STEP_NOT_STARTED: 'stepNotStarted' as ButtonTypes,

};

type ButtonDuoProps = {
    onPress: any;
    title: string;
    type: ButtonTypes;
    iconName?: string;
}

type CircularButtonDuoProps = {
    onPress: () => void;
    name: React.ComponentProps<typeof FontAwesome6>['name'];
    type: ButtonTypes;
    ref?: any;
    fontawasome?: '5' | '6';
}

type ButtonDuoArgSelectorProps = {
    setSelectedArg: (arg: string) => Dispatch<SetStateAction<any>>;
    selectedArg: string;
    argomenti: any[];
}
type CircularButtonDuoResizableProps = {
    onPress: () => void;
    name: React.ComponentProps<typeof FontAwesome6>['name'];
    type: ButtonTypes;
    ref?: any;
    fontawasome?: '5' | '6';
    style?: StyleProp<ViewStyle>;
    iconSize?: number;
}
const screenWidth = Dimensions.get('window').width;


function getButtonStyles(type: ButtonTypes, styles: any) {
    switch (type) {
        case 'primary':
            return { container: styles.primaryButton, text: styles.primaryButtonText };
        case 'success':
            return { container: styles.successButton, text: styles.successButtonText };
        case 'disabled':
            return { container: styles.disabledButton, text: styles.disabledButtonText };
        case 'stepCompleted':
            return { container: styles.stepButtonCompleted, text: styles.stepButtonCompletedText };
        case 'stepNotCompleted':
            return { container: styles.stepButtonNotCompleted, text: styles.stepButtonNotCompletedText };
        case 'stepNotCompletedGreen':
            return { container: styles.stepButtonNotCompletedGreen, text: styles.stepButtonNotCompletedGreenText };
        case 'stepNotStarted':
            return { container: styles.stepButtonNotStarted, text: styles.stepButtonNotStartedText };
        default:
            return { container: styles.primaryButton, text: styles.primaryButtonText };
    }
}



export function ButtonDuo({ onPress, title, type, iconName }: ButtonDuoProps) {
    const stylesDuo = useStyles();
    const buttonStyles = getButtonStyles(type, stylesDuo);
    return (
        <TouchableOpacity
            style={buttonStyles.container}
            onPress={onPress}
        >
            <Text style={buttonStyles.text}>{title}</Text>
            {iconName && <FontAwesome6 size={26} name={iconName} color={buttonStyles.text.color} />}
        </TouchableOpacity>
    );
}
const IconComponent = (color: string) => {
    return <FontAwesome6 name="book" size={44} color={color} />;
}
export function ButtonDuoArgSelector({ setSelectedArg, selectedArg, argomenti }: ButtonDuoArgSelectorProps ) {
    const stylesDuo = useStyles();

    const [dopen, dsetOpen] = useState(false);
    const [items, setItems] = useState(argomenti);

    return <DropDownPicker open={dopen} value={selectedArg} items={items} setItems={setItems} setOpen={dsetOpen} setValue={setSelectedArg} placeholder={selectedArg} listMode="FLATLIST" style={stylesDuo.buttonDuoArgSelector} textStyle={stylesDuo.buttonDuoArgSelectorText} listItemContainerStyle={{backgroundColor: stylesDuo.buttonDuoArgSelector.borderColor}}
    ArrowUpIconComponent={() => IconComponent(stylesDuo.buttonDuoArgSelectorText.color)}
    ArrowDownIconComponent={() => IconComponent(stylesDuo.buttonDuoArgSelectorText.color)}/>;
}

export function  CircularButtonDuo({ onPress, name, type, ref, fontawasome='6' }: CircularButtonDuoProps ) {
    const stylesDuo = useStyles();
    const buttonStyles = getButtonStyles(type, stylesDuo);
    return (
        <TouchableOpacity
            style={buttonStyles.container}
            onPress={onPress}
            ref={ref}
        >
            {fontawasome !== '6' ? <FontAwesome size={screenWidth * 0.10} name={name} color={buttonStyles.text.color} /> : <FontAwesome6 size={screenWidth * 0.13} name={name} color={buttonStyles.text.color} />}

        </TouchableOpacity>
    );
}
export function  CircularButtonDuoResizable({ onPress, name, type, ref, fontawasome='6', style, iconSize }: CircularButtonDuoResizableProps ) {
    const stylesDuo = useStyles();
    const buttonStyles = getButtonStyles(type, stylesDuo);
    return (
        <TouchableOpacity
            style={[buttonStyles.container, style]}
            onPress={onPress}
            ref={ref}
        >
            {fontawasome !== '6' ? <FontAwesome size={iconSize} name={name} color={buttonStyles.text.color} /> : <FontAwesome6 size={iconSize} name={name} color={buttonStyles.text.color} />}

        </TouchableOpacity>
    );
}
export function  CircularButtonDuoMini({ onPress, name, type, ref, fontawasome='6', style, iconSize }: CircularButtonDuoResizableProps ) {
    const stylesDuo = useStyles();
    const buttonStyles = getButtonStyles(type, stylesDuo);
    return (
        <TouchableOpacity
            style={[buttonStyles.container, style, { paddingTop: 3, padding:0 }]}
            onPress={onPress}
            ref={ref}
        >
            {fontawasome !== '6' ? <FontAwesome size={iconSize} name={name} color={buttonStyles.text.color} /> : <FontAwesome6 size={iconSize} name={name} color={buttonStyles.text.color} />}

        </TouchableOpacity>
    );
}

export function IconButtonDuo({ onPress, name }: CircularButtonDuoProps ) {
    const stylesDuo = useStyles();
    return (
        <TouchableOpacity
            style={stylesDuo.iconButton}
            onPress={onPress}
        >
            <FontAwesome6 size={12} name={name} color={stylesDuo.successButtonText.color} />
        </TouchableOpacity>
    );
}
