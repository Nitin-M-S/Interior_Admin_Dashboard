// store/api/authApi.js

import { createApi } from '@reduxjs/toolkit/query/react';

import {
	createUserWithEmailAndPassword,
	signInWithEmailAndPassword,
	signInWithPopup,
	signOut,
} from 'firebase/auth';

import { auth, googleProvider } from '../../firebase/config';
import { loginSuccess, logout as logoutAction } from '../slices/authSlice';
import { baseQueryWithRetry } from './baseApi';

export const authApi = createApi({
	reducerPath: 'authApi',
	baseQuery: baseQueryWithRetry,
	tagTypes: ['Auth', 'User'],
	endpoints: (builder) => ({
		registerWithEmail: builder.mutation({
			queryFn: async (userData, { dispatch }) => {
				console.log('🔐 AUTH API: Starting email registration', {
					timestamp: new Date().toISOString(),
					email: userData.email,
					hasPassword: !!userData.password,
				});

				try {
					console.log('🔐 AUTH API: Creating Firebase user...');
					const userCredential = await createUserWithEmailAndPassword(
						auth,
						userData.email,
						userData.password
					);

					console.log('✅ AUTH API: Firebase user created, getting token...');
					const firebaseToken = await userCredential.user.getIdToken();

					console.log(
						'🔐 AUTH API: Sending registration request to backend...'
					);
					const response = await fetch(
						`${import.meta.env.VITE_API_BASE_URL}/auth/register`,
						{
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify({
								...userData,
								firebaseToken,
								role: 'vendor',
								authProvider: 'email',
							}),
						}
					);

					console.log('🔐 AUTH API: Backend response status:', response.status);

					if (!response.ok) {
						console.error(
							'🚨 AUTH API: Backend response not ok:',
							response.status
						);
						throw new Error(`HTTP error! status: ${response.status}`);
					}

					const data = await response.json();

					console.log('🔐 AUTH API: Registration response:', {
						success: data.success,
						hasUser: !!data.user,
						hasVendor: !!data.vendor,
						hasToken: !!data.token,
					});

					if (data.success) {
						console.log(
							'✅ AUTH API: Registration successful, storing data...'
						);
						localStorage.setItem('token', data.token);
						localStorage.setItem('user', JSON.stringify(data.user));

						console.log('🔐 AUTH API: Dispatching login success...');
						dispatch(
							loginSuccess({
								user: data.user,
								vendor: data.vendor,
								token: data.token,
							})
						);
					}

					return { data };
				} catch (error) {
					console.error('🚨 AUTH API: Registration error:', {
						message: error.message,
						stack: error.stack,
						timestamp: new Date().toISOString(),
					});
					return {
						error: {
							status: 'CUSTOM_ERROR',
							data: { message: error.message },
						},
					};
				}
			},
			invalidatesTags: ['Auth'],
		}),

		loginWithEmail: builder.mutation({
			queryFn: async (credentials, { dispatch }) => {
				console.log('🔐 AUTH API: Starting email login', {
					timestamp: new Date().toISOString(),
					email: credentials.email,
					hasPassword: !!credentials.password,
				});

				try {
					console.log('🔐 AUTH API: Signing in with Firebase...');
					const userCredential = await signInWithEmailAndPassword(
						auth,
						credentials.email,
						credentials.password
					);

					console.log(
						'✅ AUTH API: Firebase signin successful, getting token...'
					);
					const firebaseToken = await userCredential.user.getIdToken();

					console.log('🔐 AUTH API: Sending login request to backend...');
					const response = await fetch(
						`${import.meta.env.VITE_API_BASE_URL}/auth/login`,
						{
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify({
								email: credentials.email,
								firebaseToken,
							}),
						}
					);

					console.log(
						'🔐 AUTH API: Backend login response status:',
						response.status
					);

					if (!response.ok) {
						console.error(
							'🚨 AUTH API: Backend login response not ok:',
							response.status
						);
						throw new Error(`HTTP error! status: ${response.status}`);
					}

					const data = await response.json();

					console.log('🔐 AUTH API: Login response data:', {
						success: data.success,
						hasUser: !!data.user,
						hasVendor: !!data.vendor,
						hasToken: !!data.token,
						tokenLength: data.token?.length || 0,
						userEmail: data.user?.email,
					});

					if (data.success) {
						console.log('✅ AUTH API: Login successful, storing data...');
						localStorage.setItem('token', data.token);
						localStorage.setItem('user', JSON.stringify(data.user));

						console.log('🔐 AUTH API: Dispatching login success to Redux...');
						// Dispatch login success to Redux
						dispatch(
							loginSuccess({
								user: data.user,
								vendor: data.vendor,
								token: data.token,
							})
						);

						console.log('✅ AUTH API: Login success dispatched');
					}

					return { data };
				} catch (error) {
					console.error('🚨 AUTH API: Login error:', {
						message: error.message,
						code: error.code,
						stack: error.stack,
						timestamp: new Date().toISOString(),
					});
					return {
						error: {
							status: 'CUSTOM_ERROR',
							data: { message: error.message },
						},
					};
				}
			},
			invalidatesTags: ['Auth'],
		}),

		// Google OAuth Registration
		registerWithGoogle: builder.mutation({
			queryFn: async (_, { dispatch }) => {
				console.log('🔐 AUTH API: Starting Google registration', {
					timestamp: new Date().toISOString(),
				});

				try {
					console.log('🔐 AUTH API: Opening Google popup...');
					const result = await signInWithPopup(auth, googleProvider);

					console.log('✅ AUTH API: Google popup successful, getting token...');
					const firebaseToken = await result.user.getIdToken();

					console.log('🔐 AUTH API: Sending Google registration to backend...');
					const response = await fetch(
						`${import.meta.env.VITE_API_BASE_URL}/auth/register`,
						{
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify({
								name: result.user.displayName || 'Google User',
								email: result.user.email,
								phone: null,
								firebaseToken,
								role: 'vendor',
								authProvider: 'google',
							}),
						}
					);

					console.log(
						'🔐 AUTH API: Google registration response status:',
						response.status
					);

					if (!response.ok) {
						console.error(
							'🚨 AUTH API: Google registration response not ok:',
							response.status
						);
						throw new Error(`HTTP error! status: ${response.status}`);
					}

					const data = await response.json();

					console.log('🔐 AUTH API: Google registration response:', {
						success: data.success,
						hasUser: !!data.user,
						hasVendor: !!data.vendor,
						hasToken: !!data.token,
					});

					if (data.success) {
						console.log(
							'✅ AUTH API: Google registration successful, storing data...'
						);
						localStorage.setItem('token', data.token);
						localStorage.setItem('user', JSON.stringify(data.user));

						console.log(
							'🔐 AUTH API: Dispatching Google registration success...'
						);
						// Dispatch login success to Redux
						dispatch(
							loginSuccess({
								user: data.user,
								vendor: data.vendor,
								token: data.token,
							})
						);
					}

					return { data };
				} catch (error) {
					console.error('🚨 AUTH API: Google registration error:', {
						message: error.message,
						code: error.code,
						stack: error.stack,
						timestamp: new Date().toISOString(),
					});
					return {
						error: {
							status: 'CUSTOM_ERROR',
							data: { message: error.message },
						},
					};
				}
			},
			invalidatesTags: ['Auth'],
		}),

		// Google OAuth Login
		loginWithGoogle: builder.mutation({
			queryFn: async (_, { dispatch }) => {
				console.log('🔐 AUTH API: Starting Google login', {
					timestamp: new Date().toISOString(),
				});

				try {
					console.log('🔐 AUTH API: Opening Google login popup...');
					const result = await signInWithPopup(auth, googleProvider);

					console.log(
						'✅ AUTH API: Google login popup successful, getting token...'
					);
					const firebaseToken = await result.user.getIdToken();

					console.log('🔐 AUTH API: Sending Google login to backend...');
					const response = await fetch(
						`${import.meta.env.VITE_API_BASE_URL}/auth/login`,
						{
							method: 'POST',
							headers: {
								'Content-Type': 'application/json',
							},
							body: JSON.stringify({
								email: result.user.email,
								firebaseToken,
							}),
						}
					);

					console.log(
						'🔐 AUTH API: Google login response status:',
						response.status
					);

					if (!response.ok) {
						console.error(
							'🚨 AUTH API: Google login response not ok:',
							response.status
						);
						throw new Error(`HTTP error! status: ${response.status}`);
					}

					const data = await response.json();

					console.log('🔐 AUTH API: Google login response:', {
						success: data.success,
						hasUser: !!data.user,
						hasVendor: !!data.vendor,
						hasToken: !!data.token,
						userEmail: data.user?.email,
					});

					if (data.success) {
						console.log(
							'✅ AUTH API: Google login successful, storing data...'
						);
						localStorage.setItem('token', data.token);
						localStorage.setItem('user', JSON.stringify(data.user));

						console.log('🔐 AUTH API: Dispatching Google login success...');
						// Dispatch login success to Redux
						dispatch(
							loginSuccess({
								user: data.user,
								vendor: data.vendor,
								token: data.token,
							})
						);
					}

					return { data };
				} catch (error) {
					console.error('🚨 AUTH API: Google login error:', {
						message: error.message,
						code: error.code,
						stack: error.stack,
						timestamp: new Date().toISOString(),
					});
					return {
						error: {
							status: 'CUSTOM_ERROR',
							data: { message: error.message },
						},
					};
				}
			},
			invalidatesTags: ['Auth'],
		}),

		// Logout
		logout: builder.mutation({
			queryFn: async (_, { dispatch }) => {
				console.log('🔐 AUTH API: Starting logout', {
					timestamp: new Date().toISOString(),
				});

				try {
					console.log('🔐 AUTH API: Signing out from Firebase...');
					await signOut(auth);

					console.log('🔐 AUTH API: Clearing localStorage...');
					localStorage.removeItem('token');
					localStorage.removeItem('user');
					localStorage.removeItem('vendorData');

					console.log('🔐 AUTH API: Dispatching logout action...');
					// Dispatch logout to Redux
					dispatch(logoutAction());

					console.log('✅ AUTH API: Logout completed successfully');
					return { data: { success: true } };
				} catch (error) {
					console.error('🚨 AUTH API: Logout error:', {
						message: error.message,
						stack: error.stack,
						timestamp: new Date().toISOString(),
					});
					return {
						error: {
							status: 'CUSTOM_ERROR',
							data: { message: error.message },
						},
					};
				}
			},
			invalidatesTags: ['Auth'],
		}),

		// Validate Session
		validateSession: builder.query({
			query: () => {
				console.log('🔐 AUTH API: Session validation query initiated', {
					timestamp: new Date().toISOString(),
					hasToken: !!localStorage.getItem('token'),
				});
				return '/auth/validate';
			},
			providesTags: ['Auth'],
			transformResponse: (response) => {
				console.log('🔐 AUTH API: Session validation response:', {
					timestamp: new Date().toISOString(),
					success: response.success,
					hasUser: !!response.user,
					hasVendor: !!response.vendor,
				});
				return response;
			},
			transformErrorResponse: (response) => {
				console.error('🚨 AUTH API: Session validation error:', {
					timestamp: new Date().toISOString(),
					status: response.status,
					data: response.data,
				});
				return response;
			},
		}),
	}),
});

export const {
	useRegisterWithEmailMutation,
	useLoginWithEmailMutation,
	useRegisterWithGoogleMutation,
	useLoginWithGoogleMutation,
	useLogoutMutation,
	useValidateSessionQuery,
} = authApi;
