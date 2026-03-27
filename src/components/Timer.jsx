import { Typography } from '@mui/material';
import { CountdownCircleTimer } from 'react-countdown-circle-timer';

export const Timer = ({ duration, onComplete }) => {
  return (
    <CountdownCircleTimer
      isPlaying
      duration={duration}
      colors={['#004777', '#F7B801', '#A30000', '#A30000']}
      colorsTime={[duration, duration * 0.66, duration * 0.33, 0]}
      onComplete={onComplete}
      size={60}
      strokeWidth={6}
    >
      {({ remainingTime }) => (
        <Typography variant="body2" component="div">
          {Math.floor(remainingTime / 60)}:{(remainingTime % 60).toString().padStart(2, '0')}
        </Typography>
      )}
    </CountdownCircleTimer>
  );
};