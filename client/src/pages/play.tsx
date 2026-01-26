import { useState, useEffect, useCallback } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { QuestionDisplay } from "@/components/question-display";
import { GameResult } from "@/components/game-result";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { GAMES, GRADES, TOPICS_BY_GRADE, type Grade } from "@shared/schema";
import { ArrowLeft, Rocket, Bot, Timer, Star, Zap } from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  rocket: Rocket,
  bot: Bot,
  timer: Timer,
};

interface Question {
  id: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  questionType: "multiple_choice" | "input";
  xpReward: number;
}

function generateQuestions(grade: Grade, count: number): Question[] {
  const questions: Question[] = [];
  const topics = TOPICS_BY_GRADE[grade];

  for (let i = 0; i < count; i++) {
    const topic = topics[i % topics.length];
    let question: Question;

    switch (grade) {
      case 1:
        if (topic === "Counting" || topic === "Addition") {
          const a = Math.floor(Math.random() * 10) + 1;
          const b = Math.floor(Math.random() * 10) + 1;
          question = {
            id: `q-${i}`,
            question: `What is ${a} + ${b}?`,
            options: [String(a + b), String(a + b + 1), String(a + b - 1), String(a + b + 2)].sort(() => Math.random() - 0.5),
            correctAnswer: String(a + b),
            questionType: "multiple_choice",
            xpReward: 10,
          };
        } else if (topic === "Subtraction") {
          const a = Math.floor(Math.random() * 10) + 5;
          const b = Math.floor(Math.random() * Math.min(a, 5)) + 1;
          question = {
            id: `q-${i}`,
            question: `What is ${a} - ${b}?`,
            options: [String(a - b), String(a - b + 1), String(a - b - 1), String(a - b + 2)].sort(() => Math.random() - 0.5),
            correctAnswer: String(a - b),
            questionType: "multiple_choice",
            xpReward: 10,
          };
        } else {
          const shapes = ["circle", "square", "triangle", "rectangle"];
          const shape = shapes[Math.floor(Math.random() * shapes.length)];
          const options = [...shapes].sort(() => Math.random() - 0.5);
          question = {
            id: `q-${i}`,
            question: `Which shape has ${shape === "circle" ? "no corners" : shape === "triangle" ? "3 corners" : shape === "square" ? "4 equal sides" : "2 long and 2 short sides"}?`,
            options,
            correctAnswer: shape,
            questionType: "multiple_choice",
            xpReward: 10,
          };
        }
        break;
      case 2:
      case 3:
        const a2 = Math.floor(Math.random() * 12) + 1;
        const b2 = Math.floor(Math.random() * 12) + 1;
        const isMultiply = topic === "Multiplication" || Math.random() > 0.5;
        if (isMultiply && grade === 3) {
          question = {
            id: `q-${i}`,
            question: `What is ${a2} × ${b2}?`,
            options: [String(a2 * b2), String(a2 * b2 + a2), String(a2 * b2 - b2), String(a2 * b2 + 1)].sort(() => Math.random() - 0.5),
            correctAnswer: String(a2 * b2),
            questionType: "multiple_choice",
            xpReward: 15,
          };
        } else {
          question = {
            id: `q-${i}`,
            question: `What is ${a2 + b2} - ${b2}?`,
            options: [String(a2), String(a2 + 1), String(a2 - 1), String(a2 + 2)].sort(() => Math.random() - 0.5),
            correctAnswer: String(a2),
            questionType: "multiple_choice",
            xpReward: 12,
          };
        }
        break;
      case 4:
      case 5:
        const a4 = Math.floor(Math.random() * 20) + 10;
        const b4 = Math.floor(Math.random() * 10) + 1;
        question = {
          id: `q-${i}`,
          question: `What is ${a4} × ${b4}?`,
          correctAnswer: String(a4 * b4),
          questionType: "input",
          xpReward: 20,
        };
        break;
      case 6:
      case 7:
      default:
        const x = Math.floor(Math.random() * 10) + 1;
        const result = Math.floor(Math.random() * 50) + 10;
        const b6 = result - x * 3;
        question = {
          id: `q-${i}`,
          question: `Solve for x: 3x + ${b6} = ${result}`,
          options: [String(x), String(x + 1), String(x - 1), String(x + 2)].sort(() => Math.random() - 0.5),
          correctAnswer: String(x),
          questionType: "multiple_choice",
          xpReward: 25,
        };
        break;
    }

    questions.push(question!);
  }

  return questions;
}

export default function PlayPage() {
  const params = useParams<{ gameId: string }>();
  const [location] = useLocation();
  const { isAuthenticated, isLoading } = useAuth();
  
  const [grade, setGrade] = useState<Grade>(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalXp, setTotalXp] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);
  const [timeSpent, setTimeSpent] = useState(0);

  const game = GAMES.find((g) => g.id === params.gameId);
  const isGuest = !isLoading && !isAuthenticated;
  const QUESTION_COUNT = isGuest ? 5 : 10;

  const saveProgressMutation = useMutation({
    mutationFn: async (data: {
      gameId: string;
      grade: number;
      score: number;
      questionsAnswered: number;
      correctAnswers: number;
      timeSpent: number;
    }) => {
      const response = await apiRequest("POST", "/api/progress", {
        ...data,
        completedAt: new Date().toISOString(),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
    },
  });

  useEffect(() => {
    const searchParams = new URLSearchParams(location.split("?")[1] || "");
    const gradeParam = searchParams.get("grade");
    if (gradeParam) {
      const parsedGrade = parseInt(gradeParam) as Grade;
      if (GRADES.includes(parsedGrade)) {
        setGrade(parsedGrade);
      }
    }
  }, [location]);

  const startGame = useCallback(() => {
    const generatedQuestions = generateQuestions(grade, QUESTION_COUNT);
    setQuestions(generatedQuestions);
    setCurrentQuestionIndex(0);
    setScore(0);
    setCorrectAnswers(0);
    setTotalXp(0);
    setStartTime(Date.now());
    setGameStarted(true);
    setGameFinished(false);
  }, [grade, QUESTION_COUNT]);

  const handleAnswer = useCallback((answer: string, isCorrect: boolean) => {
    const currentQuestion = questions[currentQuestionIndex];
    
    if (isCorrect) {
      setScore((prev) => prev + 100);
      setCorrectAnswers((prev) => prev + 1);
      setTotalXp((prev) => prev + currentQuestion.xpReward);
    }

    if (currentQuestionIndex + 1 >= questions.length) {
      const finalTimeSpent = Math.round((Date.now() - startTime) / 1000);
      setTimeSpent(finalTimeSpent);
      setGameFinished(true);
      
      if (!isGuest && params.gameId) {
        const finalCorrect = isCorrect ? correctAnswers + 1 : correctAnswers;
        const finalScore = isCorrect ? score + 100 : score;
        
        saveProgressMutation.mutate({
          gameId: params.gameId,
          grade,
          score: finalScore,
          questionsAnswered: questions.length,
          correctAnswers: finalCorrect,
          timeSpent: finalTimeSpent,
        });
      }
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  }, [currentQuestionIndex, questions, startTime, isGuest, params.gameId, grade, correctAnswers, score, saveProgressMutation]);

  const handlePlayAgain = useCallback(() => {
    startGame();
  }, [startGame]);

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">Game Not Found</h2>
          <Button asChild>
            <Link href="/games">Back to Games</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const IconComponent = iconMap[game.icon] || Rocket;

  if (!gameStarted) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild data-testid="button-back">
              <Link href="/games">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <IconComponent className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-foreground">{game.name}</h1>
                <p className="text-xs text-muted-foreground">Get ready to play!</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center pt-20 px-4">
          <Card className="p-8 max-w-md w-full text-center bg-card/80 backdrop-blur-sm neon-border">
            <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mb-6 animate-pulse-glow">
              <IconComponent className="w-10 h-10 text-white" />
            </div>
            
            <h2 className="text-2xl font-bold text-foreground mb-2">{game.name}</h2>
            <p className="text-muted-foreground mb-6">{game.description}</p>

            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-3">Select Grade Level:</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {GRADES.map((g) => (
                  <Button
                    key={g}
                    variant={grade === g ? "default" : "outline"}
                    size="sm"
                    onClick={() => setGrade(g)}
                    data-testid={`select-grade-${g}`}
                  >
                    Grade {g}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
              <div className="p-3 rounded-md bg-muted/50">
                <p className="font-bold text-foreground">{QUESTION_COUNT}</p>
                <p className="text-muted-foreground">Questions</p>
              </div>
              <div className="p-3 rounded-md bg-muted/50">
                <p className="font-bold text-foreground">30s</p>
                <p className="text-muted-foreground">Per Question</p>
              </div>
            </div>

            {isGuest && (
              <div className="mb-6 p-3 rounded-md bg-accent/10 border border-accent/30">
                <p className="text-sm text-accent">
                  Playing as guest. Sign up to save progress!
                </p>
              </div>
            )}

            <Button size="lg" onClick={startGame} className="w-full text-lg" data-testid="button-start-game">
              <Zap className="w-5 h-5 mr-2" />
              Start Game
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  if (gameFinished) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild data-testid="button-back-results">
              <Link href="/games">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <IconComponent className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-foreground">{game.name}</h1>
                <p className="text-xs text-muted-foreground">Game Complete!</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center pt-20 px-4 pb-8">
          <GameResult
            score={score}
            totalQuestions={questions.length}
            correctAnswers={correctAnswers}
            timeSpent={timeSpent}
            xpEarned={totalXp}
            onPlayAgain={handlePlayAgain}
            isGuest={isGuest}
          />
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" asChild data-testid="button-exit-game">
                <Link href="/games">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
              <div className="flex items-center gap-2">
                <IconComponent className="w-5 h-5 text-primary" />
                <span className="font-bold text-foreground">{game.name}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary">
                <Star className="w-3 h-3 mr-1" />
                {score} pts
              </Badge>
              <Badge variant="outline">
                Grade {grade}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Progress value={progress} className="flex-1 h-2" />
            <span className="text-sm text-muted-foreground">
              {currentQuestionIndex + 1}/{questions.length}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center pt-28 px-4 pb-8">
        <div className="max-w-2xl w-full">
          <QuestionDisplay
            question={currentQuestion.question}
            options={currentQuestion.options}
            correctAnswer={currentQuestion.correctAnswer}
            questionType={currentQuestion.questionType}
            onAnswer={handleAnswer}
            timeLimit={30}
          />
        </div>
      </div>
    </div>
  );
}
