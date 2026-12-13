import React, { useState } from 'react';
import {
  View,
  Text,
  Animated,
  StatusBar,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { colors } from '../../style/SplashStyle';

const SuccessScreen = ({ navigation }) => {
  const [leaving, setLeaving] = useState(false);

  const onLeaveAnimationComplete = () => {
    setLeaving(true);
    // Navigate to Login after leaving animation
    setTimeout(() => {
      navigation.navigate('Login');
    }, 500);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />

      <Animated.View
        style={[
          styles.wrapper,
          leaving && { opacity: 0 },
        ]}
      >
        <View style={styles.logoWrapper}>
          <Text style={styles.logoText}>RydLink</Text>
        </View>

        <View style={styles.successContainer}>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={styles.successTitle}>Welcome Back!</Text>
          <Text style={styles.successSubtitle}>
            Your account is verified and you're ready to explore group rides.
          </Text>
        </View>

        <Pressable
          style={[styles.button, leaving && { opacity: 0 }]}
          onPress={onLeaveAnimationComplete}
          disabled={leaving}
        >
          <Text style={styles.buttonText}>Continue</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
};

export default SuccessScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wrapper: {
    maxWidth: 300,
    padding: 40,
    borderRadius: 16,
    backgroundColor: '#1a1a1a',
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 8,
  },
  successContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  successIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 14,
    color: '#888888',
    textAlign: 'center',
    marginBottom: 30,
  },
  button: {
    width: '100%',
    padding: 12,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#0a0a0a',
    fontWeight: '600',
    fontSize: 16,
  },
});
