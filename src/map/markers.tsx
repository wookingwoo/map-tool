import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { accent, PIN_PATH, PIN_SIZE, userBlue } from '@/ui/theme';

export const USER_DOT_SIZE = 18;

export function Pin() {
  return (
    <View collapsable={false} style={PIN_SIZE}>
      <Svg {...PIN_SIZE} viewBox="0 0 30 40">
        <Path d={PIN_PATH} fill={accent} stroke="#fff" strokeWidth={2} />
        <Circle cx={15} cy={15} r={5} fill="#fff" />
      </Svg>
    </View>
  );
}

export function UserDot() {
  return <View collapsable={false} style={styles.userDot} />;
}

const styles = StyleSheet.create({
  userDot: {
    width: USER_DOT_SIZE,
    height: USER_DOT_SIZE,
    borderRadius: USER_DOT_SIZE / 2,
    borderWidth: 3,
    borderColor: '#fff',
    backgroundColor: userBlue,
  },
});
