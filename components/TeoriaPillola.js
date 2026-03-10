import { View, Text, ScrollView, Dimensions, StyleSheet } from "react-native";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useSession } from '@/context/ctx';
import Swiper5 from "./uiElements/swiper";
// Helper per elenchi puntati


function renderBullets(text, boldBeforeColon = false, formatSpecial = false, myColors, styles) {
    const lines = text.split('\n');
    const result = [];
    let buffer = [];
    let bulletsBuffer = [];
    const flushBuffer = () => {
        if (buffer.length > 0) {
            const joined = buffer.join('\n');
            // Applica formatSpecialText sempre
            result.push(
                <Text key={result.length} style={{ color: myColors.onPrimary, ...styles.resultMessage }}>{formatSpecialText(joined)}</Text>
            );
            buffer = [];
        }
    };
    const flushBullets = () => {
        if (bulletsBuffer.length > 0) {
            result.push(
                <View key={result.length} style={{ marginVertical: 5 }}>
                    {bulletsBuffer.map((b, i) => {
                        const content = b.replace(/^-\s*/, '');
                        if (boldBeforeColon) {
                            const colonIdx = content.indexOf(':');
                            if (colonIdx !== -1) {
                                const before = content.slice(0, colonIdx + 1);
                                const after = content.slice(colonIdx + 1);
                                return (
                                    <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', marginVertical: 2 }}>
                                        <Text style={{ color: myColors.onPrimary, fontWeight: 'bold', fontSize: 22, marginRight: 8, marginTop: 6 }}>{'\u2022'}</Text>
                                        <Text style={{ flexDirection: 'row', flex: 1, ...styles.resultMessage }}>
                                            <Text style={{ color: myColors.onPrimary, fontWeight: 'bold', ...styles.resultMessage }}>{before}</Text>
                                            <Text style={{ color: myColors.onPrimary, ...styles.resultMessage }}>{formatSpecialText(after)}</Text>
                                        </Text>
                                    </View>
                                );
                            }
                        }
                        return (
                            <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', marginVertical: 2 }}>
                                <Text style={{ color: myColors.onPrimary, fontWeight: 'bold', fontSize: 22, marginRight: 8, marginTop: 6 }}>{'\u2022'}</Text>
                                <Text style={{ color: myColors.onPrimary, ...styles.resultMessage, flex: 1 }}>{formatSpecialText(content)}</Text>
                            </View>
                        );
                    })}
                </View>
            );
            bulletsBuffer = [];
        }
    };
    lines.forEach((l) => {
        if (l.trim().startsWith('- ')) {
            flushBuffer();
            bulletsBuffer.push(l);
        } else {
            flushBullets();
            buffer.push(l);
        }
    });
    flushBuffer();
    flushBullets();
    return <View>{result}</View>;
}

function formatSpecialText(text) {
    // Sostituisce ~testo~ con grassetto e |testo| con italico
    const parts = [];
    let i = 0;
    const regex = /(~[^~]+~)|(\|[^|]+\|)/g;
    let lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        if (match[1]) {
            // ~grassetto~
            parts.push(<Text key={i++} style={{fontWeight: 'bold'}}>{match[1].slice(1, -1)}</Text>);
        } else if (match[2]) {
            // |italico|
            parts.push(<Text key={i++} style={{fontStyle: 'italic'}}>{match[2].slice(1, -1)}</Text>);
        }
        lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts;
}


const cardWidth = 320;

export default function TeoriaPillola({ teoria, myColors }) {
    const { mode } = useSession();

    if (!teoria || teoria === '') return null;
    const testo = typeof teoria === 'string' ? teoria.replace(/\\n/g, '\n') : '';
    let sections = [];
    if (testo.includes('VISIONE CONSIGLIATA:')) {
        const [desc, visione, tips] = testo.split(/\n\n(VISIONE CONSIGLIATA:|TIP E CONSIGLI:)/).filter(Boolean);
        sections = [
            { title: 'Pillole teoriche', content: desc },
            { title: 'Visione consigliata', content: testo.match(/VISIONE CONSIGLIATA:[\s\S]*?(?=TIP E CONSIGLI:|$)/)?.[0] || '' },
            { title: 'Tip & consigli', content: testo.match(/TIP E CONSIGLI:[\s\S]*$/)?.[0] || '' }
        ];
    } else if (testo.includes('LETTURA CONSIGLIATA:')) {
        const [desc, lettura, tips] = testo.split(/\n\n(LETTURA CONSIGLIATA:|TIP E CONSIGLI:)/).filter(Boolean);
        sections = [
            { title: 'Pillole teoriche', content: desc },
            { title: 'Lettura consigliata', content: testo.match(/LETTURA CONSIGLIATA:[\s\S]*?(?=TIP E CONSIGLI:|$)/)?.[0] || '' },
            { title: 'Tip & consigli', content: testo.match(/TIP E CONSIGLI:[\s\S]*$/)?.[0] || '' }
        ];
    } else {
        sections = [{ title: 'Pillole teoriche', content: testo }];
    }
    const splitMarkers = [
        "Quando l'uso della tecnologia diventa un problema?",
        "Attention-Capture Damaging Patterns"
    ];
    let splitHappened = false;
    if (sections.length > 0 && sections[0].content) {
        const lines = sections[0].content.split('\n');
        let foundIdx = -1;
        let foundTitle = '';
        for (let marker of splitMarkers) {
            const idx = lines.findIndex((l) => l.trim() === marker);
            if (idx !== -1) {
                foundIdx = idx;
                foundTitle = marker;
                break;
            }
        }
        if (foundIdx !== -1) {
            const before = lines.slice(0, foundIdx).join('\n');
            const after = lines.slice(foundIdx + 1).join('\n');
            sections = [
                { title: 'Pillole teoriche', content: before },
                { title: foundTitle, content: after },
                ...sections.slice(1)
            ];
            splitHappened = true;
        }
    }
    const titleMap = {
        'tip&consigli': 'tipconsigli',
        'tip e consigli': 'tipconsigli',
        'tip e consigli:': 'tipconsigli',
        'tip&consigli:': 'tipconsigli',
        'pilloleteoriche': 'pilloleteoriche',
        'visioneconsigliata': 'visioneconsigliata',
        'visioneconsigliata:': 'visioneconsigliata',
        'letturaconsigliata': 'letturaconsigliata',
        'letturaconsigliata:': 'letturaconsigliata',
    };
    const normalize = (str) => {
        const norm = str.toLowerCase().replace(/\s+/g, '').replace(/[^a-z0-9]/g, '');
        return titleMap[norm] || norm;
    };
    sections = sections.map((s, idx) => {
        if (idx > 0) {
            const lines = s.content.split('\n');
            const firstLineNorm = lines[0] ? lines[0].replace(/\s+/g, '').toLowerCase() : '';
            if (
                firstLineNorm === 'letturaconsigliata:' ||
                firstLineNorm === 'visioneconsigliata:' ||
                firstLineNorm === 'tipeconsigli:' ||
                firstLineNorm === 'tip&consigli:' ||
                firstLineNorm === 'tip e consigli:'
            ) {
                return { ...s, content: lines.slice(1).join('\n') };
            }
            return s;
        } else {
            return s;
        }
    });
    const screenW = Dimensions.get('window').width;
    const sidePadding = (screenW - cardWidth) / 2;
    let secondIcon;
    if (sections[splitHappened ? 2 : 1] && sections[splitHappened ? 2 : 1].title.toLowerCase().includes('lettura')) {
        secondIcon = <FontAwesome6 name="book" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />;
    } else {
        secondIcon = <FontAwesome6 name="video" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />;
    }
    let optionalIcon = <FontAwesome6 name="info-circle" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />;
    if (splitHappened && sections[1]) {
        const optTitle = sections[1].title.trim();
        if (optTitle === "Attention-Capture Damaging Patterns") {
            optionalIcon = <FontAwesome6 name="eye" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />;
        } else if (optTitle === "Quando l'uso della tecnologia diventa un problema?") {
            optionalIcon = <FontAwesome6 name="mobile-screen" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />;
        }
    }
    const cardIcons = splitHappened
        ? [
            <FontAwesome6 name="graduation-cap" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />, // Prima card splittata
            optionalIcon, // Opzionale (marker)
            secondIcon, // Lettura o Visione consigliata
            <FontAwesome6 name="lightbulb" size={22} color={myColors.onPrimary} style={{marginRight: 8}} /> // Tip & consigli
        ]
        : [
            <FontAwesome6 name="graduation-cap" size={22} color={myColors.onPrimary} style={{marginRight: 8}} />, // Pillole teoriche
            secondIcon, // Lettura o Visione consigliata
            <FontAwesome6 name="lightbulb" size={22} color={myColors.onPrimary} style={{marginRight: 8}} /> // Tip & consigli
        ];


    const swiperItems = sections.map((section, idx) => {
        // Logica Di Luca
        const backgroundColor = mode
            ? splitHappened
                ? idx === 0 ? '#E07B39' : idx === 1 ? '#8E44AD' : idx === 2 ? '#1E90FF' : '#C23B3B'
                : idx === 0 ? '#E07B39' : idx === 1 ? '#1E90FF' : '#C23B3B'
            : splitHappened
                ? idx === 0 ? '#FFB347' : idx === 1 ? '#CFA2F2' : idx === 2 ? '#6DD5FA' : '#FF6E7F'
                : idx === 0 ? '#FFB347' : idx === 1 ? '#6DD5FA' : '#FF6E7F';

        const borderColor = mode
            ? splitHappened
                ? idx === 0 ? '#FF9800' : idx === 1 ? '#BB86FC' : idx === 2 ? '#4FC3F7' : '#FF5252'
                : idx === 0 ? '#FF9800' : idx === 1 ? '#4FC3F7' : '#FF5252'
            : splitHappened
                ? idx === 0 ? '#FF9800' : idx === 1 ? '#9C27B0' : idx === 2 ? '#2196F3' : '#E53935'
                : idx === 0 ? '#FF9800' : idx === 1 ? '#2196F3' : '#E53935';

        // Logica contenuto d Luca
        let renderedContent;
        if (splitHappened) {
            if (idx === 3) renderedContent = renderBullets(section.content, true, false, myColors, styles);
            else if (idx === 2) renderedContent = renderBullets(section.content, false, true, myColors, styles);
            else if (idx === 1) renderedContent = renderBullets(section.content, section.content.split('\n').some(l => l.trim().startsWith('- ') && l.includes(':')), true, myColors, styles);
            else renderedContent = renderBullets(section.content, false, false, myColors, styles);
        } else {
            if (idx === 2) renderedContent = renderBullets(section.content, true, false, myColors, styles);
            else if (idx === 1) renderedContent = renderBullets(section.content, section.content.split('\n').some(l => l.trim().startsWith('- ') && l.includes(':')), true, myColors, styles);
            else renderedContent = renderBullets(section.content, false, false, myColors, styles);
        }

        return {
            id: idx,
            title: section.title,
            icon: cardIcons[idx],
            content: renderedContent,
            backgroundColor: backgroundColor,
            borderColor: borderColor,
        };
    });

    return (
        <View style={{ marginVertical: 10}}>
            <Swiper5
                items={swiperItems}
                myColors={myColors}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    resultMessage: {
        fontSize: 15,
        margin: 10,
        textAlign: 'justify',
        flex: 1,
        maxWidth: '90%'
    }
});
