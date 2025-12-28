/**
 * Novamo API Client
 * Handles all backend API communications
 */

(function() {
    'use strict';

    // Backend API URL - InfinityFree hosting
    const API_BASE_URL = 'https://novamo.wuaze.com/api';
    
    // =====================================================
    // API CLIENT CLASS
    // =====================================================

    class ApiClient {
        constructor() {
            this.baseUrl = API_BASE_URL;
            this.token = localStorage.getItem('novamo_token');
        }

        // Set auth token
        setToken(token) {
            this.token = token;
            if (token) {
                localStorage.setItem('novamo_token', token);
            } else {
                localStorage.removeItem('novamo_token');
            }
        }

        // Get headers
        getHeaders(includeAuth = true) {
            const headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            };
            
            if (includeAuth && this.token) {
                headers['Authorization'] = `Bearer ${this.token}`;
            }
            
            return headers;
        }

        // Make request
        async request(endpoint, options = {}) {
            const url = `${this.baseUrl}${endpoint}`;
            const config = {
                method: options.method || 'GET',
                headers: this.getHeaders(options.auth !== false),
                ...options
            };

            if (options.body && typeof options.body === 'object') {
                config.body = JSON.stringify(options.body);
            }

            try {
                const response = await fetch(url, config);
                const data = await response.json();

                if (!response.ok) {
                    throw new ApiError(data.message || 'Request failed', response.status, data);
                }

                return data;
            } catch (error) {
                if (error instanceof ApiError) throw error;
                throw new ApiError('Network error. Please check your connection.', 0);
            }
        }

        // GET request
        get(endpoint, options = {}) {
            return this.request(endpoint, { ...options, method: 'GET' });
        }

        // POST request
        post(endpoint, body, options = {}) {
            return this.request(endpoint, { ...options, method: 'POST', body });
        }

        // PUT request
        put(endpoint, body, options = {}) {
            return this.request(endpoint, { ...options, method: 'PUT', body });
        }

        // DELETE request
        delete(endpoint, options = {}) {
            return this.request(endpoint, { ...options, method: 'DELETE' });
        }
    }

    // Custom API Error
    class ApiError extends Error {
        constructor(message, status, data = {}) {
            super(message);
            this.name = 'ApiError';
            this.status = status;
            this.data = data;
        }
    }

    // =====================================================
    // AUTH API
    // =====================================================

    const authApi = {
        async login(email, password) {
            const response = await api.post('/login.php', { email, password }, { auth: false });
            if (response.token) {
                api.setToken(response.token);
            }
            return response;
        },

        async register(userData) {
            const response = await api.post('/register.php', userData, { auth: false });
            if (response.token) {
                api.setToken(response.token);
            }
            return response;
        },

        async logout() {
            try {
                await api.post('/logout.php');
            } finally {
                api.setToken(null);
            }
        },

        async getCurrentUser() {
            return api.get('/user.php');
        },

        async updateProfile(data) {
            return api.put('/user.php', data);
        },

        async changePassword(currentPassword, newPassword) {
            return api.post('/user.php?action=change_password', {
                current_password: currentPassword,
                new_password: newPassword
            });
        },

        async requestPasswordReset(email) {
            return api.post('/user.php?action=reset_password', { email }, { auth: false });
        },

        async verifyEmail(token) {
            return api.post('/user.php?action=verify_email', { token }, { auth: false });
        }
    };

    // =====================================================
    // PROGRAMS API
    // =====================================================

    const programsApi = {
        async getAll(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/programs.php${query ? '?' + query : ''}`);
        },

        async getById(id) {
            return api.get(`/programs.php?id=${id}`);
        },

        async join(programId) {
            return api.post('/programs.php?action=join', { program_id: programId });
        },

        async leave(programId) {
            return api.post('/programs.php?action=leave', { program_id: programId });
        },

        async getJoined() {
            return api.get('/programs.php?action=joined');
        }
    };

    // =====================================================
    // LINKS API
    // =====================================================

    const linksApi = {
        async getAll(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/links.php${query ? '?' + query : ''}`);
        },

        async create(data) {
            return api.post('/links.php', data);
        },

        async update(id, data) {
            return api.put(`/links.php?id=${id}`, data);
        },

        async delete(id) {
            return api.delete(`/links.php?id=${id}`);
        },

        async getStats(id) {
            return api.get(`/links.php?id=${id}&action=stats`);
        },

        async track(linkId, data) {
            return api.post('/links.php?action=track', { link_id: linkId, ...data }, { auth: false });
        }
    };

    // =====================================================
    // ANALYTICS API
    // =====================================================

    const analyticsApi = {
        async getDashboard(period = '7d') {
            return api.get(`/analytics.php?period=${period}`);
        },

        async getClicks(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/analytics.php?action=clicks&${query}`);
        },

        async getConversions(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/analytics.php?action=conversions&${query}`);
        },

        async getEarnings(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/analytics.php?action=earnings&${query}`);
        },

        async getGeographic() {
            return api.get('/analytics.php?action=geographic');
        },

        async getTopLinks(limit = 10) {
            return api.get(`/analytics.php?action=top_links&limit=${limit}`);
        }
    };

    // =====================================================
    // WALLET API
    // =====================================================

    const walletApi = {
        async getBalance() {
            return api.get('/wallet.php');
        },

        async getTransactions(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/wallet.php?action=transactions&${query}`);
        },

        async requestWithdrawal(amount, method, details) {
            return api.post('/wallet.php?action=withdraw', { amount, method, details });
        },

        async getPayoutMethods() {
            return api.get('/wallet.php?action=payout_methods');
        },

        async addPayoutMethod(data) {
            return api.post('/wallet.php?action=add_payout_method', data);
        },

        async removePayoutMethod(id) {
            return api.delete(`/wallet.php?action=remove_payout_method&id=${id}`);
        }
    };

    // =====================================================
    // ACHIEVEMENTS API
    // =====================================================

    const achievementsApi = {
        async getAll() {
            return api.get('/achievements.php');
        },

        async getProgress() {
            return api.get('/achievements.php?action=progress');
        },

        async getDailyChallenges() {
            return api.get('/achievements.php?action=daily');
        },

        async claimReward(achievementId) {
            return api.post('/achievements.php?action=claim', { achievement_id: achievementId });
        }
    };

    // =====================================================
    // NOTIFICATIONS API
    // =====================================================

    const notificationsApi = {
        async getAll(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/notifications.php${query ? '?' + query : ''}`);
        },

        async markAsRead(id) {
            return api.post('/notifications.php?action=read', { id });
        },

        async markAllAsRead() {
            return api.post('/notifications.php?action=read_all');
        },

        async getUnreadCount() {
            return api.get('/notifications.php?action=unread_count');
        },

        async updatePreferences(preferences) {
            return api.put('/notifications.php?action=preferences', preferences);
        }
    };

    // =====================================================
    // ADMIN API
    // =====================================================

    const adminApi = {
        // Users
        async getUsers(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/admin/users.php${query ? '?' + query : ''}`);
        },

        async updateUser(id, data) {
            return api.put(`/admin/users.php?id=${id}`, data);
        },

        async deleteUser(id) {
            return api.delete(`/admin/users.php?id=${id}`);
        },

        // Programs
        async getPrograms(params = {}) {
            const query = new URLSearchParams(params).toString();
            return api.get(`/admin/programs.php${query ? '?' + query : ''}`);
        },

        async approveProgram(id) {
            return api.post('/admin/programs.php?action=approve', { id });
        },

        async rejectProgram(id, reason) {
            return api.post('/admin/programs.php?action=reject', { id, reason });
        },

        // Payouts
        async getPendingPayouts() {
            return api.get('/admin/payouts.php?status=pending');
        },

        async approvePayout(id) {
            return api.post('/admin/payouts.php?action=approve', { id });
        },

        async rejectPayout(id, reason) {
            return api.post('/admin/payouts.php?action=reject', { id, reason });
        },

        // Analytics
        async getPlatformStats() {
            return api.get('/admin/analytics.php');
        },

        async getRevenueReport(period) {
            return api.get(`/admin/analytics.php?action=revenue&period=${period}`);
        }
    };

    // =====================================================
    // CONTACT API
    // =====================================================

    const contactApi = {
        async send(data) {
            return api.post('/contact.php', data, { auth: false });
        }
    };

    // Create global instance
    const api = new ApiClient();

    // Export to window
    window.api = api;
    window.authApi = authApi;
    window.programsApi = programsApi;
    window.linksApi = linksApi;
    window.analyticsApi = analyticsApi;
    window.walletApi = walletApi;
    window.achievementsApi = achievementsApi;
    window.notificationsApi = notificationsApi;
    window.adminApi = adminApi;
    window.contactApi = contactApi;
    window.ApiError = ApiError;

})();
