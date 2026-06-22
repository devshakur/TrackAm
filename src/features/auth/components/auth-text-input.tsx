import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { AuthColors } from '@/features/auth/constants/auth-theme';
import { AppFontFamily } from '@/shared/constants/typography';
import { Spacing } from '@/shared/constants/theme';

type AuthTextInputProps = TextInputProps & {
  label: string;
};

export function AuthTextInput({ label, secureTextEntry, style, ...props }: AuthTextInputProps) {
  const [hidden, setHidden] = useState(secureTextEntry ?? false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          placeholderTextColor={AuthColors.placeholder}
          secureTextEntry={hidden}
          style={[styles.input, style]}
          {...props}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
            onPress={() => setHidden((value) => !value)}
            style={styles.eyeButton}>
            <SymbolView
              name={{ ios: hidden ? 'eye.slash' : 'eye', android: 'visibility', web: 'visibility' }}
              size={20}
              tintColor={AuthColors.placeholder}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  label: {
    fontSize: 14,
    fontFamily: AppFontFamily.semiBold,
    color: '#111827',
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: AuthColors.inputBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AuthColors.inputBorder,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    fontSize: 15,
    fontFamily: AppFontFamily.regular,
    color: '#111827',
    minHeight: 52,
    paddingRight: 48,
  },
  eyeButton: {
    position: 'absolute',
    right: Spacing.three,
    height: '100%',
    justifyContent: 'center',
  },
});
