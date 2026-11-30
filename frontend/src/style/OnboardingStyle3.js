import { StyleSheet } from 'react-native';
import { colors } from './SplashStyle';

const BG = colors.bg;
const PRIMARY = colors.primary;
const SECONDARY = colors.secondary;

const styles = StyleSheet.create({
  /* Top navigation */
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 22,
  },

  back: {
    fontSize: 15,
    fontWeight: '700',
    color: SECONDARY,
  },

  /* Moving riders */
  mover: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  youText: {
    fontSize: 11,
    fontWeight: '900',
    color: BG,
  },

  /* Regrouping overlay */
  storyOverlay: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
  },

  /* Status badges */
  badge: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    zIndex: 5,
  },

  badgeAlert: {
    backgroundColor: PRIMARY,
  },

  badgeInfo: {
    backgroundColor: '#0B0B0D',
    borderWidth: 1.5,
    borderColor: PRIMARY,
  },

  badgeOk: {
    backgroundColor: SECONDARY,
  },

  badgeIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },

  badgeIconDark: {
    backgroundColor: BG,
  },

  badgeIconPrimary: {
    backgroundColor: PRIMARY,
  },

  badgeIconText: {
    fontSize: 11,
    fontWeight: '900',
  },

  badgeText: {
    fontSize: 12,
    fontWeight: '900',
  },

  /* Regroup point */
  regroupWrap: {
    position: 'absolute',
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  regroupPing: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: PRIMARY,
  },

  regroupLabel: {
    position: 'absolute',
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },

  regroupLabelText: {
    fontSize: 11,
    fontWeight: '800',
    color: SECONDARY,
  },

  /* Suggested route to regroup */
  guideDot: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: PRIMARY,
  },
});

export default styles;
