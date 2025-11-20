import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { RiskLevel } from '../types';

interface WarningOverlayProps {
  visible: boolean;
  riskLevel: RiskLevel;
  reason: string;
  onClose: () => void;
  onContinue?: () => void;
}

export default function WarningOverlay({ visible, riskLevel, reason, onClose, onContinue }: WarningOverlayProps) {
  if (riskLevel === 'SAFE') return null;

  const isSuspicious = riskLevel === 'SUSPICIOUS';
  const isDangerous = riskLevel === 'DANGEROUS';

  if (isSuspicious) {
    // Amber banner for suspicious
    return (
      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.bannerContainer}>
          <View style={[styles.banner, { backgroundColor: Colors.suspicious }]}>
            <Ionicons name="warning" size={24} color="white" />
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTitle}>Warning: This chat may be unsafe</Text>
              <Text style={styles.bannerText}>{reason}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close-circle" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  if (isDangerous) {
    // Red full-screen alert for dangerous
    return (
      <Modal visible={visible} animationType="fade">
        <View style={[styles.fullScreen, { backgroundColor: Colors.danger }]}>
          <Ionicons name="shield-off" size={80} color="white" style={styles.icon} />
          <Text style={styles.dangerTitle}>DANGER: This chat looks unsafe!</Text>
          <Text style={styles.dangerMessage}>{reason}</Text>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={onClose}>
              <Text style={styles.buttonText}>End Chat / Leave Game</Text>
            </TouchableOpacity>
            
            {onContinue && (
              <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={onContinue}>
                <Text style={[styles.buttonText, { color: Colors.danger }]}>Continue Anyway (Not Recommended)</Text>
              </TouchableOpacity>
            )}
          </View>
          
          <Text style={styles.footer}>Your parent has been notified</Text>
        </View>
      </Modal>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  bannerContainer: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 1000,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  bannerContent: {
    flex: 1,
    marginLeft: 12,
  },
  bannerTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bannerText: {
    color: 'white',
    fontSize: 14,
  },
  fullScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  icon: {
    marginBottom: 24,
  },
  dangerTitle: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  dangerMessage: {
    color: 'white',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 26,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  button: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: 'white',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'white',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.danger,
  },
  footer: {
    color: 'white',
    fontSize: 14,
    marginTop: 32,
    opacity: 0.8,
  },
});
