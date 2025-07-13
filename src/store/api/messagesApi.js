// store/api/messagesApi.js
import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithRetry } from './baseApi';

export const messagesApi = createApi({
	reducerPath: 'messagesApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: ['Message', 'MessageStats', 'UnreadCount'],
	endpoints: (builder) => ({
		// Send message
		sendMessage: builder.mutation({
			query: (messageData) => ({
				url: '/messages',
				method: 'POST',
				body: messageData,
			}),
			invalidatesTags: ['Message', 'MessageStats', 'UnreadCount'],
		}),

		// Get vendor's messages
		getMyMessages: builder.query({
			query: (filters = {}) => {
				const queryParams = new URLSearchParams();
				Object.entries(filters).forEach(([key, value]) => {
					if (value !== null && value !== undefined && value !== '') {
						queryParams.append(key, value);
					}
				});
				return `/messages/vendor/messages?${queryParams.toString()}`;
			},
			providesTags: ['Message'],
		}),

		// Get user's sent messages
		getUserMessages: builder.query({
			query: ({ page = 1, limit = 10 }) =>
				`/messages/my-messages?page=${page}&limit=${limit}`,
			providesTags: ['Message'],
		}),

		// Get vendor's received messages
		getVendorMessages: builder.query({
			query: ({ page = 1, limit = 10, status = null }) => {
				const queryParams = new URLSearchParams();
				queryParams.append('page', page);
				queryParams.append('limit', limit);
				if (status) queryParams.append('status', status);
				return `/messages/vendor/messages?${queryParams.toString()}`;
			},
			providesTags: ['Message'],
		}),

		// Get message statistics
		getMessageStats: builder.query({
			query: () => '/messages/vendor/stats',
			providesTags: ['MessageStats'],
		}),

		// Get unread count
		getUnreadCount: builder.query({
			query: () => '/messages/vendor/unread-count',
			providesTags: ['UnreadCount'],
		}),

		// Mark message as read
		markMessageAsRead: builder.mutation({
			query: (messageId) => ({
				url: `/messages/${messageId}/read`,
				method: 'PATCH',
			}),
			invalidatesTags: ['Message', 'MessageStats', 'UnreadCount'],
		}),

		// Mark multiple messages as read
		markMultipleAsRead: builder.mutation({
			query: (messageIds) => ({
				url: '/messages/bulk-mark-read',
				method: 'PATCH',
				body: { messageIds },
			}),
			invalidatesTags: ['Message', 'MessageStats', 'UnreadCount'],
		}),

		// Reply to message
		replyToMessage: builder.mutation({
			query: ({ messageId, replyMessage }) => ({
				url: `/messages/${messageId}/reply`,
				method: 'POST',
				body: { replyMessage },
			}),
			invalidatesTags: ['Message', 'MessageStats'],
		}),

		// Delete message
		deleteMessage: builder.mutation({
			query: (messageId) => ({
				url: `/messages/${messageId}`,
				method: 'DELETE',
			}),
			invalidatesTags: ['Message', 'MessageStats', 'UnreadCount'],
		}),
	}),
});

export const {
	useSendMessageMutation,
	useGetMyMessagesQuery,
	useGetUserMessagesQuery,
	useGetVendorMessagesQuery,
	useGetMessageStatsQuery,
	useGetUnreadCountQuery,
	useMarkMessageAsReadMutation,
	useMarkMultipleAsReadMutation,
	useReplyToMessageMutation,
	useDeleteMessageMutation,
} = messagesApi;
