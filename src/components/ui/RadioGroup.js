 import React from 'react';
import { View } from 'react-native';

/**
 * Headless single-select wrapper.
 *
 * Iterates over children and injects a boolean selected prop + onPress
 * callback into every child that carries a `groupValue` prop.
 *
 * @param {string|number} value          - Currently selected key.
 * @param {Function}      onChange       - Called with the new key on selection.
 * @param {string}        [selectedProp] - Prop name injected as the boolean (default "selected").
 * @param {object}        [style]        - Style applied to the wrapping View.
 * @param {React.ReactNode} children
 */
export default function RadioGroup({
  value,
  onChange,
  selectedProp = 'selected',
  style,
  children,
}) {
  const mapped = React.Children.map(children, (child) => {
    if (!React.isValidElement(child) || child.props.groupValue === undefined) {
      return child;
    }

    const gv = child.props.groupValue;
    const isSelected = gv === value;

    return React.cloneElement(child, {
      [selectedProp]: isSelected,
      onPress: () => {
        if (gv !== value) {
          onChange(gv);
        }
      },
      groupValue: undefined, // strip to avoid RN warnings
    });
  });

  return <View style={style}>{mapped}</View>;
}
