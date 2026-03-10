import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

import FontAwesome from '@expo/vector-icons/FontAwesome';

const ArgSelector = (props) => {
  const [expanded, setExpanded] = useState(false);
  const myColors = props.myColors;

  const iconSize = 25;

  return (
    <View style={styles.argSelectorContainer}>
  <TouchableOpacity
    style={[styles.argSelectorToggle, { backgroundColor: myColors.secondary }]}
    onPress={() => setExpanded(expanded => !expanded)}
  >
    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
      <Text
        style={[styles.argSelectorText, { color: myColors.onPrimary, flexShrink: 1 }]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        Argomento: {props.argomenti.find(a => a.value === props.selectedArg).label}
      </Text>
      {props.argomenti.find(a => a.value === props.selectedArg).current && (
        <FontAwesome
          name="hourglass-half"
          size={20}
          color={myColors.onPrimary}
          style={{ marginLeft: 5 }}
        />
      )}
    </View>
    <FontAwesome
      name={expanded ? 'caret-up' : 'caret-down'}
      size={iconSize}
      color={myColors.onPrimary}
      style={{ marginLeft: 10 }}
    />
  </TouchableOpacity>

  {expanded && (
    <View style={[styles.argListContainer, { borderColor: myColors.onPrimary }]}>
      {props.argomenti.map((a) => (
        <ArgOption
          key={a.value}
          argomento={a}
          setSelectedArg={props.setSelectedArg}
          myColors={myColors}
          selected={a.value === props.selectedArg}
          current={a.current}
        />
      ))}
    </View>
  )}
</View>

  );
};

export default ArgSelector;

function ArgOption(props){
  const myColors = props.myColors;

  return(
    <TouchableOpacity style={{backgroundColor: props.selected ? myColors.onPrimary : myColors.background, borderWidth: props.selected ? 0 : 1, borderColor: myColors.onPrimary, ...styles.optionContainer}} onPress={() => props.setSelectedArg(props.argomento.value)}>
      <Text style={{color: props.selected ? myColors.background : myColors.onPrimary, ...styles.optionText}}>
        {props.argomento.label}
        {props.argomento.current && <Text>&nbsp;<FontAwesome size={15} name="hourglass-half" color={props.selected ? myColors.background : myColors.onPrimary} /></Text>}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  argSelectorContainer: {
  justifyContent: 'center',
  margin: 10
},
argSelectorToggle: {
  padding: 10,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderRadius: 5,
},
argSelectorText: {
  fontSize: 20,
},
  argListContainer: {
    padding: 5,
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },
  optionContainer: {
    padding: 5,
    borderRadius: 5,
    marginVertical: 2
  },
  optionText: {
    fontSize: 15,
    textAlign: 'center'
  }
});
