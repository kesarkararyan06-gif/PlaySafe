import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/colors';
import { useAppStore } from '../../store/appStore';
import { apiService } from '../../services/api';
import WarningOverlay from '../../components/WarningOverlay';
import { RiskLevel } from '../../types';

export default function Simulator() {
  const user = useAppStore((state) => state.user);
  const [game, setGame] = useState('Roblox');
  const [chatText, setChatText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showWarning, setShowWarning] = useState(false);

  const sampleMessages = [
    { text: 'Hey, what game should we play next?', safe: true },
    { text: 'How old are you? What city do you live in?', safe: false },
    { text: 'You should send me a pic', safe: false },
    { text: 'Let\'s meet up at the mall tomorrow', safe: false },
    { text: "Don't tell your parents about this", safe: false },
  ];

  const analyzeChat = async (text: string) => {
    if (!user || !text.trim()) {
      Alert.alert('Error', 'Please enter a message to analyze');
      return;
    }

    setAnalyzing(true);
    setResult(null);

    try {
      const response = await apiService.analyzeChat({
        user_id: user.id,
        game,
        messages: [
          { sender: 'other', text: text.trim() }
        ],
      });

      setResult(response);

      // Show warning overlay if suspicious or dangerous
      if (response.analysis.label !== 'SAFE') {
        setShowWarning(true);
      }
    } catch (error) {
      console.error('Analysis error:', error);
      Alert.alert('Error', 'Failed to analyze chat. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const getRiskColor = (level: RiskLevel) => {
    switch (level) {
      case 'SAFE': return Colors.safe;
      case 'SUSPICIOUS': return Colors.suspicious;
      case 'DANGEROUS': return Colors.danger;
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Test Chat Simulator</Text>
        <Text style={styles.subtitle}>
          Test how PlayShield detects unsafe messages
        </Text>

        <View style={styles.gameSelector}>
          <TouchableOpacity
            style={[styles.gameButton, game === 'Roblox' && styles.gameButtonActive]}
            onPress={() => setGame('Roblox')}
          >
            <Text style={[styles.gameButtonText, game === 'Roblox' && styles.gameButtonTextActive]}>
              Roblox
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.gameButton, game === 'Minecraft' && styles.gameButtonActive]}
            onPress={() => setGame('Minecraft')}
          >
            <Text style={[styles.gameButtonText, game === 'Minecraft' && styles.gameButtonTextActive]}>
              Minecraft
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Type or paste a chat message:</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter a message to analyze..."
            placeholderTextColor={Colors.textMuted}
            value={chatText}
            onChangeText={setChatText}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[styles.analyzeButton, analyzing && styles.analyzeButtonDisabled]}
          onPress={() => analyzeChat(chatText)}
          disabled={analyzing || !chatText.trim()}
        >
          {analyzing ? (
            <ActivityIndicator color="white" />
          ) : (
            <>
              <Ionicons name="shield-checkmark" size={24} color="white" />
              <Text style={styles.analyzeButtonText}>Analyze Chat</Text>
            </>
          )}
        </TouchableOpacity>

        {result && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Ionicons 
                name={result.analysis.label === 'SAFE' ? 'checkmark-circle' : result.analysis.label === 'SUSPICIOUS' ? 'warning' : 'shield-off'} 
                size={40} 
                color={getRiskColor(result.analysis.label)} 
              />
              <View style={styles.resultHeaderText}>
                <Text style={[styles.resultLabel, { color: getRiskColor(result.analysis.label) }]}>
                  {result.analysis.label}
                </Text>
                <Text style={styles.resultConfidence}>
                  {Math.round(result.analysis.confidence * 100)}% confidence
                </Text>
              </View>
            </View>
            <Text style={styles.resultReason}>{result.analysis.reason}</Text>
            
            {result.should_alert && (
              <View style={styles.alertNotice}>
                <Ionicons name="notifications" size={20} color={Colors.primary} />
                <Text style={styles.alertNoticeText}>
                  Parent would be alerted
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={styles.samples}>
          <Text style={styles.samplesTitle}>Try these examples:</Text>
          {sampleMessages.map((msg, index) => (
            <TouchableOpacity
              key={index}
              style={styles.sampleButton}
              onPress={() => {
                setChatText(msg.text);
                analyzeChat(msg.text);
              }}
            >
              <Ionicons 
                name={msg.safe ? 'checkmark-circle' : 'warning'} 
                size={20} 
                color={msg.safe ? Colors.safe : Colors.suspicious} 
              />
              <Text style={styles.sampleText} numberOfLines={1}>{msg.text}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {result && (
        <WarningOverlay
          visible={showWarning}
          riskLevel={result.analysis.label}
          reason={result.analysis.reason}
          onClose={() => setShowWarning(false)}
          onContinue={() => setShowWarning(false)}
        />
      )}
    </KeyboardAvoidingView>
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
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    marginBottom: 24,
  },
  gameSelector: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  gameButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.backgroundCard,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  gameButtonActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '20',
  },
  gameButtonText: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  gameButtonTextActive: {
    color: Colors.primary,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    color: Colors.text,
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 12,
    padding: 16,
    color: Colors.text,
    fontSize: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 100,
  },
  analyzeButton: {
    flexDirection: 'row',
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  analyzeButtonDisabled: {
    opacity: 0.5,
  },
  analyzeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultCard: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultHeaderText: {
    flex: 1,
    marginLeft: 16,
  },
  resultLabel: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  resultConfidence: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
  resultReason: {
    color: Colors.text,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
  },
  alertNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary + '20',
    padding: 12,
    borderRadius: 8,
  },
  alertNoticeText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  samples: {
    gap: 12,
  },
  samplesTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sampleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.backgroundCard,
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  sampleText: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
  },
});
