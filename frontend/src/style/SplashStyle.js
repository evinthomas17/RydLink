import { StyleSheet } from 'react-native';

/*
  THEME: change these colours to re-skin the whole screen.
  Black / pink / white keeps the look clean and professional.
*/
export const colors = {
  bg: '#0B0B0D',        // black
  primary: '#ea6e09',   // brand orange
  secondary: '#FFFFFF', // white
};

const BG = colors.bg;
const PRIMARY = colors.primary;
const SECONDARY = colors.secondary;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 90,
    paddingBottom: 40,
    paddingHorizontal: 28,
    overflow: 'hidden',
  },

  /* Logo */
  logoArea: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ripple: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderColor: PRIMARY,
  },
  logoWrap: {
    width: 150,
    height: 150,
  },
  logoShadow: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 44,
    backgroundColor: PRIMARY,
    top: 10,
    left: 10,
  },
  logoTile: {
    width: 150,
    height: 150,
    borderRadius: 24,
    backgroundColor:'#0B0B0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 112,
    height: 112,
  },

  /* Text */
  textBlock: {
    alignItems: 'center',
  },
  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: PRIMARY,
    letterSpacing: 1,
    marginBottom: 14,
  },
  headline: {
    fontSize: 42,
    lineHeight: 46,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
    textAlign: 'center',
  },
  headlineAccent: {
    fontSize: 42,
    lineHeight: 46,
    fontWeight: '900',
    color: PRIMARY,
    letterSpacing: -1,
    textAlign: 'center',
  },
  sub: {
    marginTop: 16,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    maxWidth: 290,
  },

  /* Bottom */
  bottom: {
    width: '100%',
    alignItems: 'center',
  },

  convoy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
    marginBottom: 30,
    height: 30,
  },
  convoyLine: {
    position: 'absolute',
    width: 110,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotPrimary: { backgroundColor: PRIMARY },
  dotSecondary: { backgroundColor: SECONDARY },
  dotWhite: { backgroundColor: '#FFFFFF' },
  dotSoft: { backgroundColor: '#1216f5' },

  ctaWrap: {
    width: 260,
    height: 60,
  },
  ctaShadow: {
    position: 'absolute',
    width: 260,
    height: 60,
    borderRadius: 30,
    backgroundColor: SECONDARY,
    top: 6,
    left: 6,
  },
  cta: {
    width: 260,
    height: 60,
    borderRadius: 30,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontSize: 19,
    fontWeight: '900',
    color: BG,
    letterSpacing: 0.3,
  },

  footer: {
    marginTop: 26,
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    fontWeight: '600',
  },

  /* Animated extras */
  wordsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  orbit: {
    position: 'absolute',
    width: 220,
    height: 220,
  },
  orbitDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    elevation: 6,
    shadowColor: '#FFFFFF',
    shadowOpacity: 0.6,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  ctaGlow: {
    position: 'absolute',
    width: 260,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: PRIMARY,
  },
});

export default styles;
