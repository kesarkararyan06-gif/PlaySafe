import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

interface GameToggleProps {
  game: string;
  enabled: boolean;
  onToggle: (value: boolean) => void;
}

export default function GameToggle({ game, enabled, onToggle }: GameToggleProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Monitor {game}</Text>
      <Switch
        value={enabled}
        onValueChange={onToggle}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={enabled ? Colors.primaryLight : Colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
  },
  label: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
