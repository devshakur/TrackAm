import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { AuthColors } from '@/features/auth/constants/auth-theme';
import { AppFontFamily } from '@/shared/constants/typography';
import { Spacing } from '@/shared/constants/theme';

type SocialLoginButtonProps = {
  label: string;
  icon: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  loading?: boolean;
  disabled?: boolean;
};

export function SocialLoginButton({
  label,
  icon,
  onPress,
  style,
  loading,
  disabled,
}: SocialLoginButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        style,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && !loading && styles.pressed,
      ]}>
      {loading ? <ActivityIndicator color="#111827" size="small" /> : icon}
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: AuthColors.divider,
    borderRadius: 999,
    paddingVertical: Spacing.three,
    backgroundColor: '#FFFFFF',
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.6,
  },
  label: {
    fontSize: 15,
    fontFamily: AppFontFamily.semiBold,
    color: '#111827',
  },
});
