import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, ArrowRight } from "lucide-react";

interface QuestionDisplayProps {
  question: string;
  options?: string[];
  correctAnswer: string;
  questionType: "multiple_choice" | "input";
  onAnswer: (answer: string, isCorrect: boolean) => void;
  timeLimit?: number;
}

export function QuestionDisplay({
  question,
  options,
  correctAnswer,
  questionType,
  onAnswer,
  timeLimit = 30,
}: QuestionDisplayProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [inputAnswer, setInputAnswer] = useState("");
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(timeLimit);

  useEffect(() => {
    if (answered) return;
    
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmit("");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [answered]);

  const handleSubmit = (answer: string) => {
    if (answered) return;
    
    const normalizedAnswer = answer.toLowerCase().trim();
    const normalizedCorrect = correctAnswer.toLowerCase().trim();
    const correct = normalizedAnswer === normalizedCorrect;
    
    setSelectedAnswer(answer);
    setIsCorrect(correct);
    setAnswered(true);
    
    setTimeout(() => {
      onAnswer(answer, correct);
      setAnswered(false);
      setSelectedAnswer("");
      setInputAnswer("");
      setTimeRemaining(timeLimit);
    }, 1500);
  };

  return (
    <Card className="p-6 bg-card/80 backdrop-blur-sm neon-border">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-muted-foreground">Time Remaining</span>
          <span className={`text-sm font-bold ${timeRemaining <= 5 ? "text-destructive" : "text-foreground"}`}>
            {timeRemaining}s
          </span>
        </div>
        <Progress value={(timeRemaining / timeLimit) * 100} className="h-2" />
      </div>

      <div className="mb-6">
        <h3 className="text-xl md:text-2xl font-bold text-foreground text-center py-4">
          {question}
        </h3>
      </div>

      {questionType === "multiple_choice" && options ? (
        <div className="grid grid-cols-2 gap-3">
          {options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const showCorrect = answered && option === correctAnswer;
            const showWrong = answered && isSelected && !isCorrect;

            return (
              <Button
                key={index}
                variant={showCorrect ? "default" : showWrong ? "destructive" : "outline"}
                className={`
                  h-auto py-4 text-lg font-medium transition-all
                  ${showCorrect ? "bg-green-500 hover:bg-green-500" : ""}
                  ${!answered ? "hover-elevate" : ""}
                `}
                onClick={() => handleSubmit(option)}
                disabled={answered}
                data-testid={`option-${index}`}
              >
                {showCorrect && <CheckCircle className="w-5 h-5 mr-2" />}
                {showWrong && <XCircle className="w-5 h-5 mr-2" />}
                {option}
              </Button>
            );
          })}
        </div>
      ) : (
        <div className="flex gap-3">
          <Input
            type="text"
            value={inputAnswer}
            onChange={(e) => setInputAnswer(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit(inputAnswer)}
            placeholder="Type your answer..."
            className="text-lg h-12"
            disabled={answered}
            data-testid="input-answer"
          />
          <Button
            onClick={() => handleSubmit(inputAnswer)}
            disabled={answered || !inputAnswer}
            className="h-12 px-6"
            data-testid="button-submit-answer"
          >
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      )}

      {answered && (
        <div className={`mt-4 p-4 rounded-md text-center ${isCorrect ? "bg-green-500/20" : "bg-destructive/20"}`}>
          <div className="flex items-center justify-center gap-2">
            {isCorrect ? (
              <>
                <CheckCircle className="w-6 h-6 text-green-500" />
                <span className="text-lg font-bold text-green-500">Correct!</span>
              </>
            ) : (
              <>
                <XCircle className="w-6 h-6 text-destructive" />
                <span className="text-lg font-bold text-destructive">
                  The answer was: {correctAnswer}
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
