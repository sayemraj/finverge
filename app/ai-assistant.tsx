import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTextGeneration } from '@fastshot/ai';
import { GlassCard } from '../components/GlassCard';
import { Colors, Spacing, Typography, BorderRadius } from '../constants/theme';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const TEMPLATES = [
  {
    id: '1',
    icon: 'mail',
    title: 'Draft Client Email',
    prompt: 'Draft a professional email to a client about project progress update',
  },
  {
    id: '2',
    icon: 'document-text',
    title: 'Summarize Tasks',
    prompt: 'Summarize the following tasks into a brief executive summary for my weekly report',
  },
  {
    id: '3',
    icon: 'cash',
    title: 'Financial Advice',
    prompt: 'Give me tips on how to reduce monthly expenses and increase savings',
  },
  {
    id: '4',
    icon: 'people',
    title: 'Client Follow-up',
    prompt: 'Write a follow-up email to check on a client who hasn\'t responded in a week',
  },
];

export default function AIAssistant() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: 'Hello! I\'m your Finverge AI Assistant. I can help you draft professional emails, summarize tasks, and provide financial guidance. How can I assist you today?',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const { generateText, isLoading } = useTextGeneration();

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const response = await generateText(
        `You are a professional business and finance assistant for Finverge app. Provide helpful, concise, and professional responses. User query: ${userMessage.content}`
      );

      if (response) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, assistantMessage]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleTemplatePress = (prompt: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setInputText(prompt);
  };

  return (
    <LinearGradient colors={[Colors.darkCharcoal, Colors.charcoal]} style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color={Colors.textPrimary} />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Ionicons name="sparkles" size={24} color={Colors.gold} />
            <Text style={styles.title}>AI Assistant</Text>
          </View>
          <View style={{ width: 28 }} />
        </View>

        {/* Messages */}
        <ScrollView
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Templates - Show only at start */}
          {messages.length === 1 && (
            <View style={styles.templatesSection}>
              <Text style={styles.templatesTitle}>Quick Actions</Text>
              <View style={styles.templatesGrid}>
                {TEMPLATES.map(template => (
                  <TouchableOpacity
                    key={template.id}
                    onPress={() => handleTemplatePress(template.prompt)}
                    activeOpacity={0.7}
                  >
                    <GlassCard style={styles.templateCard}>
                      <View style={styles.templateIcon}>
                        <Ionicons name={template.icon as any} size={24} color={Colors.mint} />
                      </View>
                      <Text style={styles.templateTitle}>{template.title}</Text>
                    </GlassCard>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          {messages.map(message => (
            <View
              key={message.id}
              style={[
                styles.messageBubble,
                message.role === 'user' ? styles.userBubble : styles.assistantBubble,
              ]}
            >
              {message.role === 'assistant' && (
                <View style={styles.assistantIcon}>
                  <Ionicons name="sparkles" size={16} color={Colors.gold} />
                </View>
              )}
              <View style={[
                styles.messageContent,
                message.role === 'user' ? styles.userContent : styles.assistantContent,
              ]}>
                <Text style={styles.messageText}>{message.content}</Text>
              </View>
            </View>
          ))}

          {isLoading && (
            <View style={[styles.messageBubble, styles.assistantBubble]}>
              <View style={styles.assistantIcon}>
                <Ionicons name="sparkles" size={16} color={Colors.gold} />
              </View>
              <View style={styles.loadingBubble}>
                <ActivityIndicator color={Colors.mint} />
                <Text style={styles.loadingText}>Thinking...</Text>
              </View>
            </View>
          )}

          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Input */}
        <View style={styles.inputContainer}>
          <GlassCard style={styles.inputCard}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ask me anything..."
              placeholderTextColor={Colors.textMuted}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!inputText.trim() || isLoading}
              style={[
                styles.sendButton,
                (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
              ]}
            >
              <LinearGradient
                colors={inputText.trim() && !isLoading ? [Colors.mint, Colors.emerald] : [Colors.charcoalLight, Colors.charcoalLight]}
                style={styles.sendGradient}
              >
                <Ionicons
                  name="send"
                  size={20}
                  color={inputText.trim() && !isLoading ? Colors.textPrimary : Colors.textMuted}
                />
              </LinearGradient>
            </TouchableOpacity>
          </GlassCard>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
  },
  templatesSection: {
    marginBottom: Spacing.lg,
  },
  templatesTitle: {
    ...Typography.h3,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  templatesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  templateCard: {
    width: (Dimensions.get('window').width - Spacing.md * 3) / 2,
    padding: Spacing.md,
    alignItems: 'center',
  },
  templateIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.glassLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  templateTitle: {
    ...Typography.bodySmall,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },
  messageBubble: {
    marginBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  userBubble: {
    justifyContent: 'flex-end',
  },
  assistantBubble: {
    justifyContent: 'flex-start',
  },
  assistantIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  messageContent: {
    maxWidth: '80%',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  userContent: {
    backgroundColor: Colors.emerald,
    borderTopRightRadius: 4,
  },
  assistantContent: {
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderTopLeftRadius: 4,
  },
  messageText: {
    ...Typography.body,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassBorder,
    borderRadius: BorderRadius.md,
    borderTopLeftRadius: 4,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  inputContainer: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  inputCard: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingVertical: Spacing.sm,
  },
  input: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
    maxHeight: 100,
    paddingTop: 8,
  },
  sendButton: {
    marginLeft: Spacing.sm,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendGradient: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
