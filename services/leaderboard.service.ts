import api from './api';
import { LeaderboardEntry } from '@/types';

export const leaderboardService = {
    async getLeaderboard(scope: string = 'global', filter: string = 'all', limit: number = 100, country?: string): Promise<any> {
        const params: any = { scope, filter, limit };
        if (country) params.country = country;
        const response = await api.get('/leaderboard', { params });
        return response.data;
    },

    async getTopCountries(limit: number = 20): Promise<any> {
        const response = await api.get(`/leaderboard/top-countries?limit=${limit}`);
        return response.data;
    },

    async getUserStats(): Promise<any> {
        const response = await api.get('/leaderboard/my-stats');
        return response.data;
    },

    async getUserRank(scope: string = 'global', filter: string = 'all'): Promise<any> {
        const response = await api.get(`/leaderboard/my-rank?scope=${scope}&filter=${filter}`);
        return response.data;
    },

    async getLeaderboardSummary(): Promise<any> {
        const response = await api.get('/leaderboard/summary');
        return response.data;
    },
};