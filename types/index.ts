export interface User {
    id: string;
    email: string;
    username: string;
    name: string;
    country?: string;
    countryCode?: string;
    isEmailVerified: boolean;
    isActive: boolean;
    totpEnabled: boolean;
    lastLogin: string;
    loginCount: number;
    createdAt?: string;
    updatedAt?: string;
    phoneNumber?: string;
    quizStats?: QuizStats;
}

export interface QuizStats {
    totalQuizzesTaken: number;
    totalQuestionsAnswered: number;
    totalCorrectAnswers: number;
    totalWrongAnswers: number;
    totalMarksObtained: number;
    totalMaxMarks: number;
    averagePercentage: number;
    bestPercentage: number;
    quizzesPassed: number;
    quizzesFailed: number;
}

export interface Quiz {
    quiz_code: string;
    type: 'PRACTICE' | 'MOCK_EXAM';
    total_questions: number;
    max_marks: number;
    passing_percentage: number;
    started_at: string;
    status?: string;
    result?: string;
    percentage?: number;
    achieved_marks?: number;
    completed_at?: string;
}

export interface Question {
    question_code: string;
    question: string;
    options: Array<{ label: string; option: string }>;
    max_time: number;
    question_number: number;
    total_questions: number;
    time_remaining: {
        quiz_remaining_seconds: number;
        question_remaining_seconds: number;
    };
}

export interface QuizResult {
    quiz_code: string;
    type: string;
    status: string;
    result: 'PASS' | 'FAIL';
    percentage: number;
    achieved_marks: number;
    max_marks: number;
    total_questions: number;
    correct_answers: number;
    wrong_answers: number;
    unanswered: number;
    average_time_per_question: string;
    started_at: string;
    completed_at: string;
    total_time_taken: number;
    question_breakdown: QuestionBreakdown[];
}

export interface QuestionBreakdown {
    question_number: number;
    question_code: string;
    question_text: string;
    user_answer: string | null;
    correct_answer: string;
    is_correct: boolean;
    time_taken: number;
    explanation: string;
}

export interface LeaderboardEntry {
    rank: number;
    user_id: string;
    username: string;
    name: string;
    country: string;
    totalQuizzes: number;
    averagePercentage: number;
    bestPercentage: number;
    accuracy: number;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token?: string;
    user?: User;
}

export interface LoginInitiateResponse {
    success: boolean;
    message: string;
    identifier?: string;
    expiryMinutes?: number;
}