import React from 'react';
import { View } from 'react-native';

/**
 * Headless multi-select wrapper.
 *
 * Iterates over children and injects a boolean checked prop + toggle
 * callback into every child that carries a `groupValue` prop.
 *
 * The toggle callback is injected under `toggleProp` (default "onToggle")
 * so the **child component** decides which sub-element is pressable
 * (e.g. only the checkbox, not the whole card).
 *
 * For components where the entire surface is the toggle target (like
 * DayButton), pass `toggleProp="onPress"`.
 *
 * @param {Array}    value          - Array of currently checked keys.
 * @param {Function} onChange       - Called with the updated array.
 * @param {string}   [checkedProp]  - Prop name injected as the boolean (default "checked").
 * @param {string}   [toggleProp]   - Prop name for the toggle callback (default "onToggle").
 * @param {object}   [style]        - Style applied to the wrapping View.
 * @param {React.ReactNode} children
 */
export default function CheckGroup({
  value,
  onChange,
  checkedProp = 'checked',
  toggleProp = 'onToggle',
  style,
  children,
}) {
  const mapped = React.Children.map(children, (child) => {
    if (!React.isValidElement(child) || child.props.groupValue === undefined) {
      return child;
    }

    const gv = child.props.groupValue;
    const isChecked = value.includes(gv);

    return React.cloneElement(child, {
      [checkedProp]: isChecked,
      [toggleProp]: () => {
        const next = isChecked
          ? value.filter((v) => v !== gv)
          : [...value, gv];
        onChange(next);
      },
      groupValue: undefined, // strip to avoid RN warnings
    });
  });

  return <View style={style}>{mapped}</View>;
}
