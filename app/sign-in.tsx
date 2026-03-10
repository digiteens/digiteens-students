import React, { useState } from 'react';

import { View, Text, Dimensions, StyleSheet, TextInput, TouchableOpacity, Image, KeyboardAvoidingView, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ButtonDuo } from '@/components/uiElements/ButtonDuo';

import { router } from 'expo-router';
import { Octicons } from '@expo/vector-icons';

import { ColorsDuo } from '@/constants/Colors';

import { useSession } from '@/context/ctx';

import { getUserClassFromId } from '@/firebase/firebaseConfig';
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

export default function TabTwoScreen() {
  return (
    <LogInForm />
  );
}

function LogInForm() {
  const { setUser, setClasse, mode } = useSession();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const colorsDuo = mode == false ? ColorsDuo.light : ColorsDuo.dark;
  // Error color (not in ColorsDuo, using standard red)
  const errorColor = mode == false ? 'rgb(245, 96, 66)' : 'rgb(245, 96, 66)';

  const handleSubmit = () => {
    setErrorMessage(''); // Resetta l'errore prima di tentare il login

    const auth = getAuth();
    signInWithEmailAndPassword(auth, username, password)
      .then((userCredential) => {
        const user = userCredential.user;
        setUser({ id: user.uid } as any);

        getUserClassFromId(user.uid)
          .then(res => {
            if (res.user.ruolo !== "studente") {
              setUser(null);
              throw "User is not a student";
            }
            setClasse({ id: res.user.classe, ...res.classe });
            setUser({ id: user.uid, ...res.user });
            console.log("Logged in successfully:", user.uid);
            console.log("User data:", res.user);
            console.log("Class data:", res.classe);
            if(res.user.tailored === 'No'){
              router.replace('/quest');
            }else{
              router.replace('/(app)');
            }
          })
          .catch((error) => {
            console.error(error);
          });
      })
      .catch((error) => {
        setErrorMessage("Credenziali errate. Riprova.");
      });
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colorsDuo.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 24}
    >
      <View style={{ flex: 1, backgroundColor: colorsDuo.background }}>
        <View style={styles.mainContainer}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.container}>
              {/* Logo Section */}
              <View style={[styles.logoContainer, { }]}>
                <Image
                  style={styles.logo}
                  source={require('@/assets/images/Logo Digi-Teens.png')}
                  resizeMode="contain"
                />
              </View>

              {/* Welcome Text */}
              <View style={styles.welcomeSection}>
                <Text style={[styles.welcomeTitle, { color: colorsDuo.text }]}>
                  Benvenuto
                </Text>
                <Text style={[styles.welcomeSubtitle, { color: colorsDuo.primaryButtonDisabledText }]}>
                  Accedi al tuo account per continuare
                </Text>
              </View>

              {/* Error Message */}
              {errorMessage ? (
                <View style={[styles.errorContainer, { backgroundColor: `${errorColor}20` }]}>
                  <Octicons name="alert" size={18} color={errorColor} />
                  <Text style={[styles.errorText, { color: 'white' }]}>
                    {errorMessage}
                  </Text>
                </View>
              ) : null}

              {/* Input Fields Container */}
              <View style={styles.inputsContainer}>
                {/* Username Input */}
                <View style={styles.inputWrapper}>
                  <View style={styles.inputLabelContainer}>
                    <Octicons name="person" size={16} color={colorsDuo.primaryButtonDisabledText} />
                    <Text style={[styles.inputLabel, { color: colorsDuo.primaryButtonDisabledText }]}>
                      Username o Email
                    </Text>
                  </View>
                  <TextInput
                    style={[
                      styles.loginInput,
                      {
                        borderColor: errorMessage ? errorColor : ColorsDuo.light.stepNotCompletedIconBorder,
                        backgroundColor: ColorsDuo.light.stepNotCompletedIconBackgroundAlpha,
                        color: colorsDuo.text,
                      }
                    ]}
                    placeholder="Inserisci username o email"
                    placeholderTextColor={colorsDuo.primaryButtonDisabledText}
                    value={username}
                    onChangeText={(text) => {
                      setUsername(text);
                      if (errorMessage) setErrorMessage('');
                    }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>

                {/* Password Input */}
                <View style={styles.inputWrapper}>
                  <View style={styles.inputLabelContainer}>
                    <Octicons name="lock" size={16} color={colorsDuo.primaryButtonDisabledText} />
                    <Text style={[styles.inputLabel, { color: colorsDuo.primaryButtonDisabledText }]}>
                      Password
                    </Text>
                  </View>
                  <View style={styles.passwordInputContainer}>
                    <TextInput
                      style={[
                        styles.loginInput,
                        styles.passwordInput,
                        {
                          borderColor: errorMessage ? errorColor : ColorsDuo.light.stepNotCompletedIconBorder,
                          backgroundColor: ColorsDuo.light.stepNotCompletedIconBackgroundAlpha,
                          color: colorsDuo.text,
                        }
                      ]}
                      placeholder="Inserisci password"
                      placeholderTextColor={colorsDuo.primaryButtonDisabledText}
                      value={password}
                      onChangeText={(text) => {
                        setPassword(text);
                        if (errorMessage) setErrorMessage('');
                      }}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword((prev) => !prev)}
                      style={styles.eyeIconButton}
                      activeOpacity={0.7}
                    >
                      <Octicons
                        name={showPassword ? "eye-closed" : "eye"}
                        size={20}
                        color={colorsDuo.primaryButtonDisabledText}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          {/* Login Button - Sticky Bottom */}
          <View style={[styles.buttonContainer, { backgroundColor: colorsDuo.background }]}>
            <ButtonDuo onPress={handleSubmit} title="Accedi" type="primary" />
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};


const screenWidth = Dimensions.get('window').width;
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 16,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  logoContainer: {
    width: '100%',
    aspectRatio: 2.5,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    padding: 20,
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  logo: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  welcomeSection: {
    marginBottom: 32,
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  welcomeSubtitle: {
    fontSize: 16,
    fontWeight: '400',
    textAlign: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 24,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
    marginLeft: 8,
  },
  inputsContainer: {
    marginBottom: 24,
  },
  inputWrapper: {
    width: '100%',
    marginBottom: 20,
  },
  inputLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  loginInput: {
    width: '100%',
    padding: 16,
    borderWidth: 2,
    borderRadius: 12,
    fontSize: 16,
  },
  passwordInputContainer: {
    position: 'relative',
    width: '100%',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIconButton: {
    position: 'absolute',
    right: 16,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 24,
    paddingBottom: 24,
    paddingTop: 16,
  },
});
