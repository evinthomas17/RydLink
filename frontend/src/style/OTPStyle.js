
import { StyleSheet } from 'react-native';
import { colors } from './SplashStyle';

const BG = colors.bg;
const PRIMARY = colors.primary;

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: BG,
  },

  // Fixed Back button header
  fixedHeader: {
    paddingHorizontal: 26,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: BG,
    zIndex: 10,
    elevation: 4,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },

  backText: {
    color: PRIMARY,
    fontSize: 14,
    fontWeight: '700',
  },

  // Scrollable content
  scroll: {
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingHorizontal: 26,
    paddingTop: 25,
    paddingBottom: 40,
  },

  header: {
    marginBottom: 30,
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
    marginBottom: 25,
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
    marginBottom: 4,
  },

  subtitle: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 5,
    maxWidth: 330,
  },

  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 11,
  },

  fieldBlock: {
    marginBottom: 25,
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

  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    paddingVertical: 14,
  },

  // OTP boxes
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 15,
  },

  otpBox: {
    width: 42,
    height: 50,
    marginHorizontal: 3,
  },

  otpInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    borderWidth: 1.5,
    borderRadius: 10,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.045)',
    padding: 0,
  },

  otpInputFocused: {
    borderColor: PRIMARY,
    backgroundColor: 'rgba(234,110,9,0.1)',
  },

  // Actions
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 20,
    gap: 12,
  },

  resendButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(234,110,9,0.1)',
    borderRadius: 22,
  },

  disabledButton: {
    opacity: 0.6,
  },

  resendText: {
    color: PRIMARY,
    fontSize: 12,
    fontWeight: '700',
  },

  verifyButton: {
    width: 120,
    height: 50,
    backgroundColor: PRIMARY,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  verifyText: {
    color: BG,
    fontSize: 15,
    fontWeight: '800',
  },

  // Error
  errorBanner: {
    backgroundColor: 'rgba(255,90,90,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,90,90,0.3)',
    padding: 13,
    borderRadius: 11,
    marginTop: 10,
  },

  errorBannerText: {
    color: '#FF8888',
    fontSize: 13,
    lineHeight: 19,
  },

  // Success
  successContainer: {
    alignItems: 'center',
    paddingTop: 30,
  },

  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 36,
    backgroundColor: 'rgba(74,222,128,0.12)',
    borderWidth: 1,
    borderColor: '#4ADE80',
    color: '#4ADE80',
    fontSize: 36,
    fontWeight: '800',
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
    marginBottom: 20,
  },

  successTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },

  successDescription: {
    color: 'rgba(255,255,255,0.58)',
    fontSize: 14,
    lineHeight: 23,
    textAlign: 'center',
    marginBottom: 25,
  },

  button: {
    width: 170,
    height: 50,
    backgroundColor: PRIMARY,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    color: BG,
    fontSize: 15,
    fontWeight: '800',
  },
});

export default styles;
