import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { Colors, BorderRadius, Shadows } from '../constants/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  tint?: 'light' | 'dark' | 'default';
  variant?: 'default' | 'subtle' | 'highlight' | 'success' | 'warning';
  noPadding?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 25,
  tint = 'dark',
  variant = 'default',
  noPadding = false,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'subtle':
        return {
          borderColor: Colors.glassBorder,
          backgroundColor: 'rgba(43, 66, 58, 0.15)',
        };
      case 'highlight':
        return {
          borderColor: Colors.glassHighlight,
          backgroundColor: 'rgba(82, 183, 136, 0.1)',
        };
      case 'success':
        return {
          borderColor: Colors.success + '40',
          backgroundColor: 'rgba(82, 183, 136, 0.08)',
        };
      case 'warning':
        return {
          borderColor: Colors.warning + '40',
          backgroundColor: 'rgba(244, 162, 97, 0.08)',
        };
      default:
        return {
          borderColor: Colors.glassBorder,
          backgroundColor: Colors.glassDark,
        };
    }
  };

  const variantStyles = getVariantStyles();

  // Check if padding should be applied
  const hasPadding = style && 'padding' in style;
  const shouldApplyPadding = !noPadding && !hasPadding && style?.padding !== 0;

  return (
    <View style={[styles.container, { borderColor: variantStyles.borderColor }, style]}>
      <BlurView
        intensity={intensity}
        tint={tint}
        style={[styles.blur, { backgroundColor: variantStyles.backgroundColor }]}
      >
        {/* Subtle top highlight for depth */}
        <View style={styles.topHighlight} />
        <View style={[styles.content, shouldApplyPadding && styles.contentPadding]}>
          {children}
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    ...Shadows.card,
  },
  blur: {
    position: 'relative',
  },
  topHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  content: {
    // Content without default padding
  },
  contentPadding: {
    padding: 16,
  },
});
