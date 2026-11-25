import { useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput } from '@/src/components/ScaledText';
import { colors, inputField, inputFocused, inputLabel, spacing } from '../theme';

interface FormFieldProps extends TextInputProps {
  label: string;
}

export function FormField({ label, style, onFocus, onBlur, secureTextEntry, ...inputProps }: FormFieldProps) {
  const [focused, setFocused] = useState(false);
  // Şifre alanlarında göz simgesiyle yazılan şifre gösterilip gizlenebilir.
  const [revealed, setRevealed] = useState(false);
  const isPassword = Boolean(secureTextEntry);

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
      <View>
        <TextInput
          style={[styles.input, isPassword && styles.inputWithIcon, focused && inputFocused, style]}
          placeholderTextColor={colors.slate400}
          secureTextEntry={isPassword && !revealed}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setRevealed((value) => !value)}
            hitSlop={8}
            style={styles.eyeButton}
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Şifreyi gizle' : 'Şifreyi göster'}
          >
            <Ionicons
              name={revealed ? 'eye-off-outline' : 'eye-outline'}
              size={21}
              color={focused ? colors.primary : colors.slate400}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: spacing.md,
    gap: 6,
  },
  label: {
    ...inputLabel,
  },
  labelFocused: {
    color: colors.primary,
  },
  input: {
    ...inputField,
  },
  inputWithIcon: {
    paddingRight: 48,
  },
  eyeButton: {
    position: 'absolute',
    right: 4,
    top: 0,
    bottom: 0,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
