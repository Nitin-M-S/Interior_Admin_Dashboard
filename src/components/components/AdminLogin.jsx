// src/components/AdminLogin.jsx - UPDATED FOR MONGODB AUTH
import { Button } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Lock, User } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { loginSuccess, setSessionChecked } from '../../store/slices/authSlice';
import { clearError } from '../../store/slices/uiSlice';

const AdminLogin = () => {
	const [formData, setFormData] = useState({
		email: '',
		password: '',
	});
	const [showPassword, setShowPassword] = useState(false);
	const [errors, setErrors] = useState({});
	const [isLoading, setIsLoading] = useState(false);
	const [isInitializing, setIsInitializing] = useState(true);

	const navigate = useNavigate();
	const dispatch = useDispatch();

	const { isAuthenticated, sessionChecked, token, admin } = useSelector(
		(state) => state.auth
	);
	const { error } = useSelector((state) => state.ui);

	// Initialize session check
	useEffect(() => {
		const initializeSession = () => {
			try {
				if (!sessionChecked) {
					dispatch(setSessionChecked(true));
				}
				setIsInitializing(false);
			} catch (error) {
				console.error('Session initialization error:', error);
				setIsInitializing(false);
			}
		};

		const timer = setTimeout(initializeSession, 100);
		return () => clearTimeout(timer);
	}, [sessionChecked, dispatch]);

	// Handle admin authentication redirect
	useEffect(() => {
		if (
			!isInitializing &&
			sessionChecked &&
			isAuthenticated &&
			token &&
			admin
		) {
			navigate('/admin/dashboard', { replace: true });
		}
	}, [isAuthenticated, sessionChecked, navigate, isInitializing, token, admin]);

	// Clear errors when component mounts
	useEffect(() => {
		dispatch(clearError());
	}, [dispatch]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));

		if (errors[name]) {
			setErrors((prev) => ({ ...prev, [name]: '' }));
		}

		if (error) {
			dispatch(clearError());
		}
	};

	const validateForm = () => {
		const newErrors = {};

		if (!formData.email) {
			newErrors.email = 'Email is required';
		} else if (!/\S+@\S+\.\S+/.test(formData.email)) {
			newErrors.email = 'Please enter a valid email address';
		}

		if (!formData.password) {
			newErrors.password = 'Password is required';
		} else if (formData.password.length < 6) {
			newErrors.password = 'Password must be at least 6 characters';
		}

		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validateForm()) return;

		setIsLoading(true);
		setErrors({});

		try {
			// MongoDB-only admin login
			const response = await fetch(
				`${import.meta.env.VITE_API_BASE_URL}/admin/login`,

				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify({
						email: formData.email,
						password: formData.password,
					}),
				}
			);

			const result = await response.json();

			if (result.success) {
				// Save to localStorage
				localStorage.setItem('token', result.token);
				localStorage.setItem('admin', JSON.stringify(result.admin));

				// Update Redux state
				dispatch(
					loginSuccess({
						user: result.admin,
						admin: result.admin,
						token: result.token,
					})
				);

				// Navigate to dashboard
				navigate('/admin/dashboard', { replace: true });
			} else {
				setErrors({
					submit: result.message || 'Login failed. Please try again.',
				});
			}
		} catch (err) {
			console.error('Admin login error:', err);
			setErrors({
				submit: 'Network error. Please check your connection and try again.',
			});
		} finally {
			setIsLoading(false);
		}
	};

	if (isInitializing) {
		return (
			<div className="min-h-screen flex items-center justify-center bg-gray-50">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
					<p className="text-gray-600">Initializing...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="h-screen w-screen flex">
  {/* Left side image */}
  <div className="hidden md:block md:w-1/2 h-full">
    <img
      className="w-full h-full object-cover"
      src="https://images.pexels.com/photos/1090638/pexels-photo-1090638.jpeg"
      alt="Interior design"
    />
  </div>

  {/* Right side login card */}
  <div className="w-full md:w-1/2 h-full flex items-center justify-center bg-gray-50 p-6">
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
	     <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
  <p className="text-lg text-gray-600 font-medium">Interior Admin</p>

        <CardDescription>Sign in to your admin dashboard</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email field */}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                className={`pl-10 ${errors.email ? 'border-red-500' : ''}`}
              />
            </div>
            {errors.email && (
              <p className="text-sm text-red-500">{errors.email}</p>
            )}
          </div>

          {/* Password field */}
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className={`pl-10 pr-10 ${
                  errors.password ? 'border-red-500' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password}</p>
            )}
          </div>

          {/* Submit error */}
          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}

          {/* Submit button */}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  </div>
</div>

	);
};

export default AdminLogin;
