import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAppStore } from '../../store/appStore';
import { apiService } from '../../services/api';
import AlertCard from '../../components/AlertCard';
import { Alert } from '../../types';

export default function Notifications() {
  const user = useAppStore((state) => state.user);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);

  const loadAlerts = async () => {
    if (!user) return;
    try {
      const data = await apiService.getAlerts(user.id);
      setAlerts(data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const handleAlertPress = async (alert: Alert) => {
    setSelectedAlert(alert);
    if (!alert.read) {
      await apiService.markAlertRead(alert.id);
      await loadAlerts();
    }
  };

  const unreadCount = alerts.filter(a => !a.read).length;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
      >
        {alerts.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle" size={80} color={Colors.safe} />
            <Text style={styles.emptyTitle}>All Clear!</Text>
            <Text style={styles.emptyText}>
              No alerts yet. PlayShield is actively monitoring for unsafe chats.
            </Text>
          </View>
        ) : (
          <>
            {unreadCount > 0 && (
              <View style={styles.header}>
                <Text style={styles.headerText}>
                  {unreadCount} new alert{unreadCount !== 1 ? 's' : ''}
                </Text>
              </View>
            )}
            
            {alerts.map((alert) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                onPress={() => handleAlertPress(alert)}
              />
            ))}
          </>
        )}
      </ScrollView>

      {selectedAlert && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Alert Details</Text>
              <TouchableOpacity onPress={() => setSelectedAlert(null)}>
                <Ionicons name="close" size={28} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={[styles.badge, { backgroundColor: selectedAlert.risk_level === 'DANGEROUS' ? Colors.danger : Colors.suspicious }]}>
                <Text style={styles.badgeText}>{selectedAlert.risk_level}</Text>
              </View>
              
              <Text style={styles.modalGame}>{selectedAlert.game}</Text>
              <Text style={styles.modalMessage}>{selectedAlert.message}</Text>
              <Text style={styles.modalDetails}>{selectedAlert.details}</Text>
              
              <Text style={styles.modalTime}>
                {new Date(selectedAlert.created_at).toLocaleString()}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setSelectedAlert(null)}
            >
              <Text style={styles.modalButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 24,
  },
  header: {
    backgroundColor: Colors.primary + '20',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  headerText: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalBody: {
    marginBottom: 24,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 16,
  },
  badgeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  modalGame: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 16,
    color: Colors.text,
    marginBottom: 12,
    lineHeight: 24,
  },
  modalDetails: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 16,
    lineHeight: 22,
  },
  modalTime: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  modalButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
