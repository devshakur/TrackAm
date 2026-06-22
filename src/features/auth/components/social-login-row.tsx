import { SymbolView } from 'expo-symbols';
import { StyleSheet, Text, View } from 'react-native';

import { SocialLoginButton } from '@/features/auth/components/social-login-button';
import { AuthColors } from '@/features/auth/constants/auth-theme';
import { AppFontFamily } from '@/shared/constants/typography';
import { Spacing } from '@/shared/constants/theme';

function GoogleIcon() {
  return (
    <View style={styles.googleIcon}>
      <Text style={styles.googleG}>G</Text>
    </View>
  );
}

function AppleIcon() {
  return (
    <SymbolView
      name={{ ios: 'apple.logo', android: 'phone_iphone', web: 'phone_iphone' }}
      size={20}
      tintColor="#111827"
    />
  );
}

type SocialLoginRowProps = {
  onGooglePress?: () => void;
  onApplePress?: () => void;
  googleLoading?: boolean;
  appleLoading?: boolean;
  appleDisabled?: boolean;
};

export function SocialLoginRow({
  onGooglePress,
  onApplePress,
  googleLoading,
  appleLoading,
  appleDisabled,
}: SocialLoginRowProps) {
  return (
    <View style={styles.container}>
      <SocialLoginButton
        disabled={googleLoading || appleLoading}
        icon={<GoogleIcon />}
        label="Google"
        loading={googleLoading}
        onPress={onGooglePress}
      />
      {appleDisabled ? null : (
        <SocialLoginButton
          disabled={googleLoading || appleLoading}
          icon={<AppleIcon />}
          label="Apple"
          loading={appleLoading}
          onPress={onApplePress}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  googleIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AuthColors.divider,
  },
  googleG: {
    fontSize: 13,
    fontFamily: AppFontFamily.bold,
    color: '#4285F4',
  },
});
