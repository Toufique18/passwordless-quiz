import api from './api';
import { Quiz, Question, QuizResult } from '@/types';

export const quizService = {
    async startQuiz(type: string, totalQuestions: number, category?: string[]): Promise<{ quiz: Quiz }> {
        const payload: Record<string, any> = {
            type,
            total_questions: totalQuestions,
        };

        if (Array.isArray(category) && category.length > 0) {
            payload.category = category;
        }

        const response = await api.post('/quiz/start', payload);
        return response.data;
    },

    async getCurrentQuestion(quizCode: string): Promise<{ question: Question }> {
        const response = await api.get(`/quiz/${quizCode}/current-question`);
        return response.data;
    },

    async getHint(quizCode: string): Promise<{ hint: { hint: string; question_code: string } }> {
        const response = await api.get(`/quiz/${quizCode}/hint`);
        return response.data;
    },

    async getAnswer(quizCode: string): Promise<{ answer: { correct_answer: string; explanation: string } }> {
        const response = await api.get(`/quiz/${quizCode}/answer`);
        return response.data;
    },

    async markOption(quizCode: string, selectedOption: string): Promise<any> {
        const response = await api.post(`/quiz/${quizCode}/mark-option`, {
            selected_option: selectedOption,
        });
        return response.data;
    },

    async getQuizResult(quizCode: string): Promise<{ result: QuizResult }> {
        const response = await api.get(`/quiz/${quizCode}/result`);
        return response.data;
    },

    async getUserQuizHistory(limit: number = 10, offset: number = 0): Promise<{ quizzes: Quiz[]; total: number }> {
        const response = await api.get(`/quiz/user/history?limit=${limit}&offset=${offset}`);
        return response.data;
    },

    async cancelQuiz(quizCode: string): Promise<void> {
        await api.post(`/quiz/${quizCode}/cancel`);
    },
};