import RNSlider from '@react-native-community/slider';
import { Platform, View, Text, StyleSheet } from 'react-native';
import { colors, fonts } from '../../theme';

/**
 * Themed slider wrapping @react-native-community/slider.
 *
 * @param {number}   value              - Current value.
 * @param {Function} [onValueChange]    - Called with the new value on drag.
 * @param {number}   [minimumValue=0]   - Minimum value.
 * @param {number}   [maximumValue=1]   - Maximum value.
 * @param {number}   [step=0]           - Snap increment (0 = continuous).
 * @param {string}   [label]            - When provided, renders a label + value row above the track.
 * @param {string}   [suffix='']        - Appended to the displayed value (e.g. "%").
 * @param {Function} [formatValue]      - Custom formatter; receives value, returns string.
 * @param {object}   [style]            - Style for the outer wrapper View.
 * @param {object}   props              - All remaining props forwarded to RNSlider.
 */
export default function Slider({
  label,
  value,
  onValueChange,
  minimumValue = 0,
  maximumValue = 1,
  step = 0,
  suffix = '',
  formatValue,
  style,
  thumbTintColor,
  minimumTrackTintColor,
  maximumTrackTintColor,
  ...rest
}) {
  const display = formatValue
    ? formatValue(value)
    : `${value}${suffix}`;

  return (
    <View style={style}>
      {label != null && (
        <View style={s.labelRow}>
          <Text style={s.label}>{label}</Text>
          <Text style={s.label}>{display}</Text>
        </View>
      )}
      <RNSlider
        value={value}
        onValueChange={onValueChange}
        minimumValue={minimumValue}
        maximumValue={maximumValue}
        step={step}
        thumbTintColor={thumbTintColor ?? colors.acid}
        minimumTrackTintColor={minimumTrackTintColor ?? colors.acid}
        maximumTrackTintColor={
          maximumTrackTintColor ?? (Platform.OS === 'android' ? colors.muted2 : colors.dim)
        }
        {...rest}
      />
    </View>
  );
}

const s = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 8,
    color: colors.muted,
  },
});
