import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Alert as AlertType } from '../types';

interface AlertCardProps {
  alert: AlertType;
  onPress: () => void;
}

export default function AlertCard({ alert, onPress }: AlertCardProps) {
  const getIconAndColor = () => {
    switch (alert.risk_level) {
      case 'DANGEROUS':
        return { icon: 'shield-off' as const, color: Colors.danger };
      case 'SUSPICIOUS':
        return { icon: 'warning' as const, color: Colors.suspicious };
      default:
        return { icon: 'checkmark-circle' as const, color: Colors.safe };
    }
  };

  const { icon, color } = getIconAndColor();

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.game}>{alert.game}</Text>
          <Text style={[styles.badge, { backgroundColor: color }]}>{alert.risk_level}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>{alert.message}</Text>
        <Text style={styles.time}>{new Date(alert.created_at).toLocaleString()}</Text>
      </View>
      
      {!alert.read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.backgroundCard,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  game: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  badge: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  message: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 4,
  },
  time: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    marginLeft: 8,
  },
});
