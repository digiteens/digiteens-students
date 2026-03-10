import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useState, useRef } from 'react';
import { Image, ImageBackground, StyleSheet, Text, TouchableOpacity, View, Dimensions, useColorScheme } from 'react-native';
import Popover from 'react-native-popover-view';
import { equip, getUserClassFromId, buy, assignBadge, publishMessage } from '@/firebase/firebaseConfig';
import { useSession } from '@/context/ctx';
import { useStyles } from '@/constants/Styles';
import { ColorsDuo } from '@/constants/Colors';
import { ButtonDuo, ButtonTypeDuo } from '@/components/uiElements/ButtonDuo';

import CurrencyLogo from './CurrencyLogo';

const dayjs = require('dayjs');

const screenWidth = Dimensions.get('window').width;

function ShopAvatar(props){
    const {user} = useSession();
    const myColors = props.myColors;
    const stylesDuo = useStyles();
    const isDarkMode = useColorScheme() === 'dark';
    const duoColors = isDarkMode ? ColorsDuo.dark : ColorsDuo.light;

    return(
        <View style={styles.shopContainer}>
             <View style={{ ...styles.avatarCardsContainer}}>
                {props.avatar.map((a, i) => {return {...a, id: i}}).filter(a => {
                    if(a.tailored !== undefined){
                        if(a.tailored !== user.tailored)
                            return false;
                    }
                    if(a.requiredBadge !== undefined){
                        if(user.badgeottenuti === undefined || user.badgeottenuti && !user.badgeottenuti.includes(a.requiredBadge))
                            return false;
                    }
                    return true;
                }).map(a => <AvatarCard key={a.id} avatar={a} myColors={myColors} duoColors={duoColors} stylesDuo={stylesDuo} equipaggiato={a.source === user.propic} comprato={user && user.avatarComprati && user.avatarComprati.includes(a.id)} /> )}
            </View>
        </View>
    );
}

export default ShopAvatar;

function AvatarCard(props){
    const avatar = props.avatar;
    const myColors = props.myColors;
    const duoColors = props.duoColors;
    const stylesDuo = props.stylesDuo;
    const avatarCardButtonRef = useRef();
    const [confirmation, setConfirmation] = useState(false);
    const [popoverPlacement, setPopoverPlacement] = useState('top');
    const [popoverKey, setPopoverKey] = useState(0); // Forza rerender
    const {user, setUser, classe, setClasse} = useSession();

    const handlePress = async () => {
        if(props.comprato){
            try{
                await equip(user.id, 'avatar', avatar.id);
                await publishMessage(classe.id, {
                    timestamp: dayjs().format("YYYY/MM/DD HH:mm"),
                    message: "profilo",
                });
            }
            catch(e){
                console.error("Errore: ", e);
            }
            finally{
                getUserClassFromId(user.id)
                    .then(res => {
                        setUser({ id: user.id, ...res.user });
                        setClasse({ id: res.user.classe, ...res.classe });
                    })
                    .catch((error) => {
                        console.error(error);
                    });
            }
        }
        else{
            if (avatarCardButtonRef.current && avatarCardButtonRef.current.measureInWindow) {
                avatarCardButtonRef.current.measureInWindow((x, y, width, height) => {
                    const windowHeight = Dimensions.get('window').height;
                    if (y < 180) {
                        setPopoverPlacement('bottom');
                    } else if (windowHeight - (y + height) < 180) {
                        setPopoverPlacement('top');
                    } else {
                        setPopoverPlacement('top');
                    }
                    setPopoverKey(prev => prev + 1);
                    setConfirmation(true);
                });
            } else {
                setPopoverPlacement('top');
                setPopoverKey(prev => prev + 1);
                setConfirmation(true);
            }
        }
    };

    const getButtonStyle = () => {
        if (props.equipaggiato) {
            return {
                backgroundColor: duoColors.stepCompletedIconBackground,
                borderColor: duoColors.stepCompletedIconBorder,
                borderWidth: 2,
                borderBottomWidth: 5,
            };
        } else if (props.comprato) {
            return {
                backgroundColor: duoColors.successButton,
                borderColor: duoColors.successButtonBorder,
                borderWidth: 1,
                borderBottomWidth: 5,
            };
        } else {
            return {
                backgroundColor: duoColors.primaryButton,
                borderColor: duoColors.primaryButtonBorder,
                borderWidth: 1,
                borderBottomWidth: 5,
            };
        }
    };

    const getButtonTextColor = () => {
        if (props.equipaggiato) {
            return duoColors.stepCompletedIconCheckmark;
        } else if (props.comprato) {
            return duoColors.successButtonText;
        } else {
            return duoColors.primaryButtonText;
        }
    };

    return(
        <TouchableOpacity ref={avatarCardButtonRef} disabled={props.equipaggiato} onPress={handlePress}>
            <ImageBackground
                source={{uri: user?.coverpic || duoColors.background}}
                style={{borderColor: duoColors.primaryButtonBorder, ...styles.avatarCard}}
                imageStyle={{ opacity: 0.8, resizeMode: 'cover', borderRadius: 4, width:  (screenWidth - 65) / 2}}
            >
                <View style={{ backgroundColor: 'transparent', opacity: 0.8, borderRadius: 8, padding: 8 }}>
                    <Image style={styles.avatarImage} source={{uri: avatar.source}} />
                    <TouchableOpacity
                        style={[{...getButtonStyle(), ...styles.cardButton}]}
                        onPress={handlePress}
                        disabled={props.equipaggiato}
                    >
                        {props.comprato ? (
                            props.equipaggiato ? (
                                <Text style={{color: getButtonTextColor(), ...styles.cardButtonText}}
                                    allowFontScaling={true}
                                    adjustsFontSizeToFit={true}
                                >Equipaggiato</Text>
                            ) : (
                                <Text style={{color: getButtonTextColor(), ...styles.cardButtonText}}
                                    allowFontScaling={true}
                                    adjustsFontSizeToFit={true}
                                >Equipaggia</Text>
                            )
                        ) : (
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                                <Text style={{color: getButtonTextColor(), ...styles.cardButtonText}}
                                    allowFontScaling={true}
                                    adjustsFontSizeToFit={true}
                                >{avatar.prezzo}&nbsp;</Text>
                                <CurrencyLogo dim={15} />
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </ImageBackground>
            <Popover
                key={popoverKey}
                isVisible={confirmation}
                from={avatarCardButtonRef}
                onRequestClose={() => setConfirmation(false)}
                placement={popoverPlacement}
                popoverStyle={{
                    ...styles.confirmationContainer,
                    backgroundColor: duoColors.background,
                    maxWidth: screenWidth * 0.9,
                    alignSelf: 'center',
                }}
                displayArea={{
                    x: 0,
                    y: 40,
                    width: screenWidth,
                    height: Dimensions.get('window').height - 40
                }}
            >
                {avatar.prezzo <= user.punti ? <View style={{backgroundColor: duoColors.background, ...styles.confirmationContainer}}>
                    <Text style={{color: duoColors.text, ...styles.confirmationText}}
                        allowFontScaling={true}
                        adjustsFontSizeToFit={true}
                    >Sei sicuro di voler spendere {avatar.prezzo}&nbsp;<CurrencyLogo dim={15} /> per comprare questo avatar?</Text>
                    <View style={[styles.confirmationButtonContainer, {alignItems: 'center', justifyContent: 'center'}]}>
                        <ButtonDuo
                            onPress={() => setConfirmation(false)}
                            title="Annulla"
                            type={ButtonTypeDuo.DISABLED}
                        />
                        <ButtonDuo
                            onPress={async () => {
                            try{
                                await buy(user.id, 'avatar', avatar.id);
                                if(!user.badgeottenuti || !user.badgeottenuti.includes('b3')){
                                    await assignBadge(user.id, 'b3');
                                    setUser(user => {
                                        const myU = user;
                                        if(myU.badgeottenuti && myU.badgeottenuti != []){
                                            myU.badgeottenuti = [...myU.badgeottenuti, 'b3'];
                                        }
                                        else{
                                            myU.badgeottenuti = ['b3'];
                                        }
                                        return myU;
                                    });
                                }
                                if(user.avatarComprati.length + user.sfondiComprati.length >= 5 && !user.badgeottenuti.includes('b5')){
                                    await assignBadge(user.id, 'b5');
                                    setUser(user => {
                                        const myU = user;
                                        if(myU.badgeottenuti && myU.badgeottenuti != []){
                                            myU.badgeottenuti = [...myU.badgeottenuti, 'b5'];
                                        }
                                        else{
                                            myU.badgeottenuti = ['b5'];
                                        }
                                        return myU;
                                    });
                                }
                            }
                            catch(e){
                                console.error("Errore: ", e);
                            }finally{
                                getUserClassFromId(user.id)
                                    .then(res => {
                                        setUser({ id: user.id, ...res.user });
                                        setClasse({ id: res.user.classe, ...res.classe });
                                        setConfirmation(false);
                                    })
                                    .catch((error) => {
                                        console.error(error);
                                    });
                            }
                            }}
                            title="Compra"
                            type={ButtonTypeDuo.PRIMARY}
                        />
                    </View>
                </View> :
                <View style={{backgroundColor: duoColors.background, ...styles.confirmationContainer, alignItems: 'center', justifyContent: 'center'}}>
                    <Text
                      style={{color: duoColors.text, ...styles.confirmationText, width: '100%', textAlign: 'center', flexWrap: 'wrap'}}
                      allowFontScaling={true}
                      adjustsFontSizeToFit={true}
                      numberOfLines={3}
                    >Non hai abbastanza <CurrencyLogo dim={15} />! Torna quando ne avrai abbastanza.</Text>
                </View>}
            </Popover>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    shopContainer: {
        margin: 10
    },
    shopToggle: {
        flex: 1,
        padding: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 5
    },
    shopToggleText: {
        fontSize: 25,
        textAlign: 'center',
        width: 'auto',
        flexShrink: 1
    },
    avatarCardsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between'
    },
    avatarCard: {
        borderWidth: 2,
        borderRadius: 8,
        padding: 8,
        margin: 4,
        width: (screenWidth - 56) / 2, // Accounts for container padding (16), container border (4), and card margins (16) = 36 total
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    avatarImage: {
        width: '100%',
        aspectRatio: 1,
        borderRadius: 8,
        marginBottom: 8
    },
    cardButton: {
        marginTop: 5,
        padding: 8,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        minHeight: 40,
    },
    cardButtonText: {
        fontSize: 14,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    coinImageInBuyButton: {
        width: 15,
        height: 15
    },
    confirmationContainer: {
        padding: 10,
        flex: 1
    },
    confirmationText: {
        fontSize: 15,
        textAlign: 'center',
        width: '100%'
    },
    confirmationButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        gap: 10
    }
});
