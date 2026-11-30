import { StyleSheet, Dimensions } from 'react-native';

import { colors } from './SplashStyle';

const BG = colors.bg;
const PRIMARY = colors.primary;
const SECONDARY = colors.secondary;

const { width, height } = Dimensions.get('window');

export const CARD_W = width - 56;

// Responsive map height for different phone sizes.
export const CARD_H = Math.min(
  290,
  Math.max(220, height * 0.34)
);

const styles = StyleSheet.create({

  /* Main Container */

  container: {
    flex: 1,
    backgroundColor: BG,
    paddingTop: 56,
    paddingBottom: 36,
    paddingHorizontal: 28,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },

  /* Top Bar */

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: PRIMARY,
    letterSpacing: 0.5,
  },

  skip: {
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
  },

  /* Mini Map Card */

  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 32,
    backgroundColor: '#17151a',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    alignSelf: 'center',
  },

  gridH: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },

  gridV: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },

  /* Route */

  routeDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  routeDone: {
    backgroundColor: PRIMARY,
  },

  routeTodo: {
    backgroundColor: 'rgba(255,255,255,0.28)',
  },

  dest: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: SECONDARY,
    borderWidth: 3,
    borderColor: BG,
  },

  /* Rider Pins */

  pinWrap: {
    position: 'absolute',
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  pinPing: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: PRIMARY,
  },

  pin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: BG,
  },

  pinLeader: {
    backgroundColor: PRIMARY,
  },

  pinMember: {
    backgroundColor: SECONDARY,
  },

  pinText: {
    fontSize: 14,
    fontWeight: '900',
  },

  pinTextLeader: {
    color: BG,
  },

  pinTextMember: {
    color: BG,
  },

  /* Map Information Chips */

  chipTop: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },

  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PRIMARY,
    marginRight: 8,
  },

  chipBottom: {
    position: 'absolute',
    bottom: 14,
    right: 14,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },

  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: SECONDARY,
  },

  /* Introduction Text */

  textBlock: {
    alignItems: 'flex-start',
  },

  title: {
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
  },

  titleAccent: {
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '900',
    color: PRIMARY,
    letterSpacing: -1,
  },

  sub: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.7)',
    maxWidth: 320,
  },

  /* Features */

  features: {
    gap: 12,
  },

  feature: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  featureIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: 'rgba(234,110,9,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },

  featureIconText: {
    fontSize: 18,
    fontWeight: '900',
    color: PRIMARY,
  },

  featureText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: SECONDARY,
  },

  /* Footer */

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dots: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  pageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginRight: 8,
  },

  pageDotActive: {
    width: 28,
    backgroundColor: PRIMARY,
  },

  /* Next Button */

  nextWrap: {
    width: 150,
    height: 56,
  },

  nextShadow: {
    position: 'absolute',
    width: 150,
    height: 56,
    borderRadius: 28,
    backgroundColor: SECONDARY,
    top: 5,
    left: 5,
  },

  next: {
    width: 150,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },

  nextText: {
    fontSize: 18,
    fontWeight: '900',
    color: BG,
  },

});

export default styles;
