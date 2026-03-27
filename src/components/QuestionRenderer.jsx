import { useState } from "react";
import { Card, CardContent, Typography, RadioGroup, FormControlLabel, Radio, TextField } from "@mui/material";

const QuestionRenderer = ({ question, index, onAnswerChange, savedAnswer }) => {
  const [answer, setAnswer] = useState(savedAnswer || "");

  const handleChange = (value) => {
    setAnswer(value);
    onAnswerChange(index, value);
  };

  if (question.type === "mcq") {
    const options = question.options && question.options.length === 4 ? question.options : ["", "", "", ""];
    const letters = ["A", "B", "C", "D"];

    return (
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            {index + 1}. {question.text}
          </Typography>
          <RadioGroup value={answer} onChange={(e) => handleChange(e.target.value)}>
            {letters.map((letter, i) => (
              <FormControlLabel
                key={letter}
                value={letter}
                control={<Radio />}
                label={`${letter}. ${options[i]}`}
              />
            ))}
          </RadioGroup>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="subtitle1" gutterBottom>
          {index + 1}. {question.text}
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={4}
          value={answer}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="Write your answer here..."
        />
      </CardContent>
    </Card>
  );
};

export default QuestionRenderer;