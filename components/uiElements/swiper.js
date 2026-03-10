import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');
// Adattiamo la larghezza per renderla simile alla tua cardWidth originale ma responsive
const itemWidth = width * 0.85;
const offset = itemWidth;
const spacing = (width - itemWidth) / 2;

export default function Swiper5({ items, myColors }) {
    const [activeIndex, setActiveIndex] = useState({ current: 0, previous: null });
    const scale = useRef(new Animated.Value(0)).current;
    const scrollX = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        animate();
    }, []);

    useEffect(() => {
        animate();
    }, [activeIndex]);

    const animate = () => {
        scale.setValue(0);
        Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 1,
            bounciness: 8
        }).start();
    };

    const onScroll = (e) => {
        const x = e.nativeEvent.contentOffset.x;
        let newIndex = Math.floor((x / itemWidth) + 0.5);
        // Protezione out of bounds
        if (newIndex < 0) newIndex = 0;
        if (newIndex >= items.length) newIndex = items.length - 1;

        if (activeIndex.current !== newIndex) {
            setActiveIndex({ current: newIndex, previous: activeIndex.current });
        }
    };

    return (
        <View style={styles.container}>
            {/* Background Animato che cambia colore */}
            {items.map((item, i) => (
                <Animated.View
                    key={item.id}
                    style={[styles.bgColor, {
                        zIndex: i === activeIndex.current ? 0 : (i === activeIndex.previous ? -1 : -2),
                        backgroundColor: item.backgroundColor, // Usa il colore calcolato in TeoriaPillola
                        transform: [{ scale: i === activeIndex.current ? scale : 1 }],
                        opacity: 0.6 // Leggera trasparenza per non essere troppo aggressivo sullo sfondo
                    }]}
                />
            ))}

            <ScrollView
                horizontal
                pagingEnabled={false} // Disabilito il paging standard per usare snapToInterval custom
                decelerationRate="fast"
                snapToInterval={itemWidth} // Scatta esattamente larghezza card
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                    paddingHorizontal: spacing, // Centra la prima e l'ultima card
                    paddingVertical: 20
                }}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: false, listener: onScroll }
                )}
                scrollEventThrottle={16}
            >
                {items.map((item, i) => (
                    <Item
                        key={item.id}
                        item={item}
                        index={i}
                        scrollX={scrollX}
                        myColors={myColors}
                    />
                ))}
            </ScrollView>

            {/* Indicatori (pallini) */}
            <View style={styles.indicatorContainer}>
                {items.map((x, i) => (
                    <View
                        key={i}
                        style={[
                            styles.indicator,
                            i === activeIndex.current && {
                                backgroundColor: myColors.onPrimary,
                                width: 16 // Pillola attiva più larga
                            }
                        ]}
                    />
                ))}
            </View>
        </View>
    );
}

// Componente Card Singola
function Item({ item, index, scrollX, myColors }) {
    // Animazione Parallasse / Scale sulla card stessa mentre si scrolla
    const inputRange = [
        (index - 1) * itemWidth,
        index * itemWidth,
        (index + 1) * itemWidth,
    ];

    const scale = scrollX.interpolate({
        inputRange,
        outputRange: [0.9, 1, 0.9],
        extrapolate: 'clamp',
    });

    const opacity = scrollX.interpolate({
        inputRange,
        outputRange: [0.7, 1, 0.7],
        extrapolate: 'clamp',
    });

    return (
        <Animated.View style={{
            width: itemWidth,
            transform: [{ scale }],
            opacity
        }}>
            <View style={[styles.cardContainer, {
                backgroundColor: item.backgroundColor,
                borderColor: item.borderColor,
            }]}>
                <View style={styles.cardHeader}>
                    {item.icon}
                    <Text style={[styles.cardTitle, { color: myColors.onPrimary }]}>
                        {item.title}
                    </Text>
                </View>

                <ScrollView style={{ maxHeight: height * 0.42 }}>
                    {item.content}
                </ScrollView>
            </View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        // Rimosso height fissa per adattarsi al contenuto
        width: width,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
        paddingBottom: 30
    },
    bgColor: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
        width: width,
        // height viene ereditata dal container
        borderRadius: width, // Effetto cerchio che si espande
        transform: [{ scale: 0 }]
    },
    cardContainer: {
        borderRadius: 24,
        padding: 20,
        marginHorizontal: 5, // Piccolo margine tra le card
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.25,
        shadowRadius: 14,
        elevation: 8,
        borderWidth: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.2)',
        paddingBottom: 8
    },
    cardTitle: {
        fontWeight: 'bold',
        fontSize: 20,
        textAlign: 'center',
        letterSpacing: 0.5,
        flex: 1,
    },
    indicatorContainer: {
        flexDirection: 'row',
        marginTop: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    indicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.5)',
        marginHorizontal: 4,
        transition: 'width 0.3s'
    }
});
