import { StyleSheet } from 'react-native';
import { colors } from './SplashStyle';

const BG = colors.bg;
const PRIMARY = colors.primary;
const SECONDARY = colors.secondary;

const styles = StyleSheet.create({
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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

  broadcast: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: PRIMARY,
  },

  youText: {
    fontSize: 11,
    fontWeight: '900',
    color: BG,
  },

  /* Live preview badge */
  liveBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
  },

  liveBadgeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: BG,
    marginRight: 7,
  },

  liveBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: BG,
    letterSpacing: 0.4,
  },

  /* Location sharing preview */
  sharePill: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 8,
    borderRadius: 22,
  },

  shareText: {
    fontSize: 11,
    fontWeight: '700',
    color: SECONDARY,
    marginRight: 10,
  },

  toggleTrack: {
    width: 46,
    height: 26,
    borderRadius: 13,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    padding: 3,
  },

  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
});

export default styles;
