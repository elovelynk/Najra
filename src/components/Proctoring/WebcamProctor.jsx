import { useEffect, useRef } from 'react';
import Webcam from 'react-webcam';
import { storage } from '../../firebase/config';
import { ref, uploadBytes } from 'firebase/storage';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { Paper } from '@mui/material';

export const WebcamProctor = ({ examId, userId, attemptId, interval = 10000 }) => {
  const webcamRef = useRef(null);

  useEffect(() => {
    let captureInterval;
    const captureAndUpload = async () => {
      if (webcamRef.current) {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
          const blob = await fetch(imageSrc).then(res => res.blob());
          const filename = `${examId}/${userId}/${attemptId}/${Date.now()}.jpg`;
          const storageRef = ref(storage, `proctoring/${filename}`);
          await uploadBytes(storageRef, blob);
          await addDoc(collection(db, 'proctorLogs'), {
            examId,
            userId,
            attemptId,
            timestamp: new Date(),
            type: 'snapshot',
            url:` proctoring/${filename}`,
          });
        }
      }
    };
    captureInterval = setInterval(captureAndUpload, interval);
    return () => clearInterval(captureInterval);
  }, [examId, userId, attemptId]);

  return (
    <Paper
      elevation={3}
      sx={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        width: 192,
        height: 144,
        overflow: 'hidden',
        borderRadius: 2,
        border: '2px solid #ccc',
      }}
    >
      <Webcam
        audio={false}
        ref={webcamRef}
        screenshotFormat="image/jpeg"
        videoConstraints={{ facingMode: 'user' }}
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </Paper>
  );
};