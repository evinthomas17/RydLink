
import { StyleSheet } from 'react-native';
import { colors } from './SplashStyle';

const PRIMARY = colors.primary;
const SECONDARY = colors.secondary;

const styles = StyleSheet.create({

  /* Fixed Header */

  fixedHeader: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.bg,
    zIndex: 10,
    elevation: 4,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  back: {
    fontSize: 15,
    fontWeight: '700',
    color: SECONDARY,
  },

  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: PRIMARY,
    letterSpacing: 0.5,
  },

  /* Password Strength Meter */

  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  strengthBar: {
    flex: 1,
    flexDirection: 'row',
  },

  segment: {
    flex: 1,
    height: 5,
    borderRadius: 3,
    marginRight: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },

  strengthText: {
    width: 56,
    textAlign: 'right',
    fontSize: 12,
    fontWeight: '800',
  },

  /* Field Hints */

  hint: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.45)',
  },

  /* Password Match Message */

  matchText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '800',
    color: '#4ADE80',
  },

});

export default styles;
