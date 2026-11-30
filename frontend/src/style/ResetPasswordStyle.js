
import { StyleSheet } from 'react-native';
import { colors } from './SplashStyle';

export default StyleSheet.create({

  flex: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  // Fixed Header

  fixedHeader: {
    paddingHorizontal: 26,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.bg,
    zIndex: 10,
    elevation: 4,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },

  backText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },

  // Scrollable Content

  scroll: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: 26,
    paddingTop: 30,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 35,
  },

  logoWrap: {
    width: 76,
    height: 76,
    borderRadius: 23,
    backgroundColor: '#0B0B0D',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },

  logoImage: {
    width: 58,
    height: 58,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -0.7,
  },

  titleAccent: {
    color: colors.primary,
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -0.7,
  },

  subtitle: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 15,
    maxWidth: 330,
  },

  form: {
    width: '100%',
  },

  fieldBlock: {
    marginBottom: 25,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 11,
  },

  inputRow: {
    minHeight: 57,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.045)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },

  inputError: {
    borderColor: '#FF6B6B',
  },

  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    paddingVertical: 14,
  },

  toggleText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    paddingLeft: 10,
  },

  hint: {
    color: 'rgba(255,255,255,0.42)',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 10,
  },

  errorText: {
    color: '#FF7777',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },

  matchText: {
    color: '#4ADE80',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 9,
  },

  // Password Strength

  strengthContainer: {
    marginTop: 13,
  },

  strengthBars: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },

  strengthBar: {
    flex: 1,
    height: 5,
    borderRadius: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  strengthActive: {
    backgroundColor: colors.primary,
  },

  strengthText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
  },

  // Error Message

  errorBanner: {
    backgroundColor: 'rgba(255,90,90,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,90,90,0.3)',
    padding: 13,
    borderRadius: 11,
    marginBottom: 20,
  },

  errorBannerText: {
    color: '#FF8888',
    fontSize: 13,
    lineHeight: 19,
  },

  // Reset Button

  button: {
    minHeight: 56,
    backgroundColor: colors.primary,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 16,
    marginTop: 5,
  },

  buttonText: {
    color: colors.bg,
    fontSize: 15,
    fontWeight: '800',
  },

  // Footer

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },

  footerText: {
    color: 'rgba(255,255,255,0.48)',
    fontSize: 13,
  },

  footerLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },

  // Success Screen

  successContainer: {
    alignItems: 'center',
    paddingTop: 15,
  },

  successIcon: {
    width: 76,
    height: 76,
    borderRadius: 40,
    backgroundColor: 'rgba(74,222,128,0.12)',
    borderWidth: 1,
    borderColor: '#4ADE80',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },

  successIconText: {
    color: '#4ADE80',
    fontSize: 38,
    fontWeight: '800',
  },

  successTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },

  successDescription: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 30,
  },

});
