import { StyleSheet } from 'react-native';
import { colors } from './SplashStyle';

const BG = colors.bg;
const PRIMARY = colors.primary;
const SECONDARY = colors.secondary;
export const ERROR = '#FF6B6B';

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: BG },

  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingTop: 64,
    paddingBottom: 36,
    paddingHorizontal: 28,
  },

  /* Header */
  header: {
    alignItems: 'flex-start',
    marginBottom: 30,
  },
  logoWrap: {
    width: 76,
    height: 76,
    marginBottom: 26,
    transform: [{ rotate: '-6deg' }],
  },
  logoShadow: {
    position: 'absolute',
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: PRIMARY,
    top: 6,
    left: 6,
  },
  logoTile: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: '#0B0B0D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: { width: 56, height: 56 },

  title: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  titleAccent: {
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '900',
    color: PRIMARY,
    letterSpacing: -1,
  },
  sub: {
    marginTop: 12,
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,255,255,0.7)',
  },

  /* Form */
  banner: {
    backgroundColor: 'rgba(255,107,107,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,107,0.45)',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '700',
    color: ERROR,
  },
  fieldBlock: { marginBottom: 18 },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: SECONDARY,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: 18,
    borderWidth: 1.5,
    backgroundColor: '#17151a',
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    paddingVertical: 0,
  },
  toggle: {
    fontSize: 13,
    fontWeight: '800',
    color: PRIMARY,
    marginLeft: 10,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: ERROR,
  },
  forgotRow: {
    alignItems: 'flex-end',
    marginTop: -4,
    marginBottom: 26,
  },
  forgot: {
    fontSize: 14,
    fontWeight: '800',
    color: PRIMARY,
  },

  /* Button */
  btnWrap: {
    height: 60,
  },
  btnShadow: {
    position: 'absolute',
    left: 6,
    right: -6,
    top: 6,
    height: 60,
    borderRadius: 30,
    backgroundColor: SECONDARY,
  },
  btn: {
    height: 60,
    borderRadius: 30,
    backgroundColor: PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontSize: 19,
    fontWeight: '900',
    color: BG,
    letterSpacing: 0.3,
  },

  /* Footer */
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 38,
  },
  footerText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '900',
    color: PRIMARY,
  },
});

export default styles;
