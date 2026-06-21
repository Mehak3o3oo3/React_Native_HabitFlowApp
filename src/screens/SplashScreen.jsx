import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width, height } = Dimensions.get('window');

export default function SplashScreen({ onFinish }) {
  const { theme } = useTheme();

  // Animations
  const logoScale = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  const exitOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    startAnimation();
  }, []);

  const startAnimation = () => {

    // Step 1 — Logo appears
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),

      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start(() => {

      // Step 2 — Waves animate
      Animated.stagger(150, [
        Animated.timing(wave1, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),

        Animated.timing(wave2, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),

        Animated.timing(wave3, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start(() => {

        // Step 3 — Exit splash
        setTimeout(() => {
          Animated.timing(exitOpacity, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }).start(() => onFinish());
        }, 1000);

      });

    });
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { opacity: exitOpacity }
      ]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1A6FE8"
      />

      {/* Background */}
      <View style={styles.bg} />

      {/* Background circles */}
      <View style={styles.bgCircle1} />
      <View style={styles.bgCircle2} />
      <View style={styles.bgCircle3} />

      {/* Center content */}
      <View style={styles.center}>

        {/* Logo */}
        <Animated.View
          style={[
            styles.logoBox,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
            },
          ]}
        >

          {/* Outer ring */}
          <View style={styles.logoRingOuter}>

            {/* Inner ring */}
            <View style={styles.logoRingInner}>

              {/* Waves */}
              <View style={styles.waveContainer}>

                {/* Wave 1 */}
                <Animated.View
                  style={[
                    styles.wave,
                    styles.wave1,
                    {
                      opacity: wave1,
                      transform: [
                        {
                          translateY: wave1.interpolate({
                            inputRange: [0, 1],
                            outputRange: [10, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                />

                {/* Wave 2 */}
                <Animated.View
                  style={[
                    styles.wave,
                    styles.wave2,
                    {
                      opacity: wave2,
                      transform: [
                        {
                          translateY: wave2.interpolate({
                            inputRange: [0, 1],
                            outputRange: [10, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                />

                {/* Wave 3 */}
                <Animated.View
                  style={[
                    styles.wave,
                    styles.wave3,
                    {
                      opacity: wave3,
                      transform: [
                        {
                          translateY: wave3.interpolate({
                            inputRange: [0, 1],
                            outputRange: [10, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                />

                {/* Wave Emoji */}
                <Text style={styles.waveEmoji}>🌊</Text>

              </View>

            </View>

          </View>

        </Animated.View>

      </View>

      {/* Bottom waves */}
      <View style={styles.bottomWaves}>
        <View style={styles.bottomWave1} />
        <View style={styles.bottomWave2} />
        <View style={styles.bottomWave3} />
      </View>

      {/* Bottom text */}
      <Animated.Text
        style={[
          styles.bottomText,
          { opacity: logoOpacity }
        ]}
      >
        Your journey starts here 🌊
      </Animated.Text>

    </Animated.View>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#1A6FE8',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Background
  bg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1A6FE8',
  },

  bgCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#ffffff08',
    top: -80,
    right: -60,
  },

  bgCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#ffffff06',
    bottom: 100,
    left: -60,
  },

  bgCircle3: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#ffffff05',
    top: 200,
    left: 40,
  },

  // Center
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Logo
  logoBox: {
    marginBottom: 10,
  },

  logoRingOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#ffffff15',
    borderWidth: 2,
    borderColor: '#ffffff30',
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoRingInner: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#ffffff20',
    borderWidth: 2,
    borderColor: '#ffffff40',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  waveContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  wave: {
    position: 'absolute',
    borderRadius: 50,
  },

  wave1: {
    width: 80,
    height: 80,
    backgroundColor: '#ffffff15',
    top: -20,
  },

  wave2: {
    width: 60,
    height: 60,
    backgroundColor: '#ffffff20',
    top: -10,
  },

  wave3: {
    width: 40,
    height: 40,
    backgroundColor: '#ffffff25',
    top: 0,
  },

  waveEmoji: {
    fontSize: 52,
  },

  // Bottom waves
  bottomWaves: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    overflow: 'hidden',
  },

  bottomWave1: {
    position: 'absolute',
    bottom: 0,
    left: -20,
    right: -20,
    height: 80,
    backgroundColor: '#ffffff08',
    borderTopLeftRadius: 100,
    borderTopRightRadius: 80,
  },

  bottomWave2: {
    position: 'absolute',
    bottom: 0,
    left: -10,
    right: -10,
    height: 55,
    backgroundColor: '#ffffff10',
    borderTopLeftRadius: 80,
    borderTopRightRadius: 100,
  },

  bottomWave3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 35,
    backgroundColor: '#ffffff15',
    borderTopLeftRadius: 60,
    borderTopRightRadius: 80,
  },

  // Bottom text
  bottomText: {
    position: 'absolute',
    bottom: 40,
    fontSize: 13,
    color: '#ffffffAA',
    fontWeight: '600',
  },

});