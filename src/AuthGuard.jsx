// AuthGuard.jsx - FIXED SESSION PERSISTENCE
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { loginSuccess, setSessionChecked } from './store/slices/authSlice';

const AuthGuard = ({ children }) => {
	const dispatch = useDispatch();
	const [isValidating, setIsValidating] = useState(true);
	const { isAuthenticated, sessionChecked, token, admin } = useSelector(
		(state) => state.auth
	);

	useEffect(() => {
		const validateSession = async () => {
			console.log('🔐 AuthGuard: Starting session validation...');

			try {
				const storedToken = localStorage.getItem('token');
				const storedAdmin = localStorage.getItem('admin');

				console.log('🔐 AuthGuard: Checking stored data:', {
					hasToken: !!storedToken,
					hasAdmin: !!storedAdmin,
					tokenLength: storedToken?.length || 0,
					currentAuth: isAuthenticated,
					currentAdmin: !!admin,
				});

				if (storedToken && storedAdmin) {
					// Parse and validate admin data
					const adminData = JSON.parse(storedAdmin);

					if (adminData && adminData.id && adminData.email) {
						console.log(
							'✅ AuthGuard: Valid admin session found, restoring...'
						);

						// ✅ FIXED: Restore session instead of just setting session checked
						dispatch(
							loginSuccess({
								user: adminData,
								admin: adminData,
								token: storedToken,
							})
						);

						// Set session as checked AFTER restoration
						if (!sessionChecked) {
							dispatch(setSessionChecked(true));
						}

						setIsValidating(false);
						return;
					}
				}

				console.log('❌ AuthGuard: No valid session found, clearing storage');
				localStorage.removeItem('token');
				localStorage.removeItem('admin');

				if (!sessionChecked) {
					dispatch(setSessionChecked(true));
				}
			} catch (error) {
				console.error('❌ AuthGuard: Session validation error:', error);
				localStorage.removeItem('token');
				localStorage.removeItem('admin');

				if (!sessionChecked) {
					dispatch(setSessionChecked(true));
				}
			}

			setIsValidating(false);
		};

		// Only validate if session hasn't been checked yet
		if (!sessionChecked) {
			validateSession();
		} else {
			setIsValidating(false);
		}
	}, [sessionChecked, dispatch, isAuthenticated, admin]);

	// Show loading while validating
	if (isValidating) {
		return (
			<div className="min-h-screen bg-gray-50 flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
					<p className="text-gray-600">Validating session...</p>
				</div>
			</div>
		);
	}

	// Check authentication after validation is complete
	if (sessionChecked && (!isAuthenticated || !admin || !token)) {
		console.log('❌ AuthGuard: Authentication failed, redirecting to login');
		return <Navigate to="/login" replace />;
	}

	console.log('✅ AuthGuard: Authentication successful, allowing access');
	return children;
};

export default AuthGuard;
