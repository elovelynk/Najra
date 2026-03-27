import { useEffect } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { useSnackbar } from 'notistack'; // optional, but we'll show a MUI Snackbar

export const TabSwitchDetector = ({ examId, userId, attemptId }) => {
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        addDoc(collection(db, 'proctorLogs'), {
          examId,
          userId,
          attemptId,
          timestamp: new Date(),
          type: 'tab_switch',
        });
        enqueueSnackbar('Warning: Switching tabs is not allowed during exam!', { variant: 'warning' });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [examId, userId, attemptId, enqueueSnackbar]);

  return null;
};