// src/AuthGuard.jsx - SIMPLIFIED VERSION
import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { setSessionChecked } from './store/slices/authSlice';

const AuthGuard = ({ children }) => {
	const dispatch = useDispatch();
	const { isAuthenticated, sessionChecked, token } = useSelector(
		(state) => state.auth
	);

	// ✅ SIMPLE SESSION CHECK - NO API VALIDATION
	useEffect(() => {
		if (!sessionChecked) {
			// If we have a token, consider it valid for now
			if (token || localStorage.getItem('token')) {
				dispatch(setSessionChecked(true));
			} else {
				dispatch(setSessionChecked(true));
			}
		}
	}, [sessionChecked, token, dispatch]);

	// Show loading while checking session
	if (!sessionChecked) {
		return <div>Loading...</div>;
	}

	// Redirect if no token
	if (!token && !localStorage.getItem('token')) {
		return <Navigate to="/login" replace />;
	}

	return children;
};

export default AuthGuard;
