
import React, { useState } from 'react';
import './App.css';

function ResetPasswordPage() {
  // Extract reset token from email URL
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // API base URL

  const apiBaseUrl = 'http://10.14.31.89:8000';

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError('');

    if (!token) {
      setError('Invalid or expired reset link.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${apiBaseUrl}/api/v1/auth/reset-password/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            token,
            password: newPassword,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        setNewPassword('');
        setConfirmPassword('');
      } else {
        const errorDetails = data.errors?.password;

        setError(
          Array.isArray(errorDetails)
            ? errorDetails[0]
            : data.message || data.detail || 'Failed to reset password.'
        );
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    backgroundColor: '#3a3a3a',
    border: '1px solid #5a5a5a',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '14px',
    marginBottom: '8px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const buttonStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    backgroundColor: '#ea6e09',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: 'bold',
    fontSize: '14px',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.7 : 1,
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#1a1a1a',
        color: '#fff',
        fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: '600px',
          margin: '0 auto',
          padding: '40px 20px',
        }}
      >
        {/* Header */}
        <div
          style={{
            textAlign: 'center',
            marginBottom: '32px',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              margin: '0 auto 16px',
              background: '#ea6e09',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span
              style={{
                color: '#fff',
                fontSize: '24px',
                fontWeight: 'bold',
              }}
            >
              RY
            </span>
          </div>

          <h1
            style={{
              fontSize: '24px',
              fontWeight: 'bold',
              marginBottom: '8px',
              color: '#fff',
            }}
          >
            Reset Your Password
          </h1>

          <p
            style={{
              color: '#aaa',
              fontSize: '14px',
            }}
          >
            Enter your new password below
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div
            style={{
              backgroundColor: '#3b2020',
              border: '1px solid #fc9a9a',
              color: '#ff9999',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '20px',
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        {/* Success message */}
        {success ? (
          <div
            style={{
              backgroundColor: '#2a2a2a',
              border: '1px solid #444',
              padding: '24px',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <h3
              style={{
                marginBottom: '12px',
                color: '#ea6e09',
              }}
            >
              Password Updated!
            </h3>

            <p
              style={{
                color: '#ccc',
                lineHeight: 1.6,
              }}
            >
              Your password has been updated. You can now log in with your
              new password.
            </p>

            <button
              type="button"
              style={{
                ...buttonStyle,
                marginTop: '20px',
              }}
              onClick={() => {
                window.location.href = '/login';
              }}
            >
              Continue to Login
            </button>
          </div>
        ) : (
          /* Reset password form */
          <form
            onSubmit={handleSubmit}
            style={{
              marginTop: '24px',
              backgroundColor: '#2a2a2a',
              padding: '24px',
              borderRadius: '8px',
            }}
          >
            {/* New password */}
            <div
              style={{
                marginBottom: '16px',
              }}
            >
              <label
                style={{
                  display: 'block',
                  fontWeight: 'bold',
                  marginBottom: '8px',
                  color: '#ccc',
                }}
              >
                New Password
              </label>

              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                }}
              >
                <input
                  type={showPassword ? 'text' : 'password'}
                  style={inputStyle}
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    marginBottom: '8px',
                    padding: '0 12px',
                    backgroundColor: '#3a3a3a',
                    border: '1px solid #5a5a5a',
                    borderRadius: '6px',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <p
                style={{
                  fontSize: '12px',
                  color: '#888',
                  marginBottom: '0',
                  marginTop: '4px',
                }}
              >
                Must be at least 8 characters. Follow your account's password
                requirements.
              </p>
            </div>

            {/* Confirm password */}
            <div
              style={{
                marginBottom: '16px',
              }}
            >
              <label
                style={{
                  display: 'block',
                  fontWeight: 'bold',
                  marginBottom: '8px',
                  color: '#ccc',
                }}
              >
                Confirm Password
              </label>

              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                }}
              >
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  style={inputStyle}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  style={{
                    marginBottom: '8px',
                    padding: '0 12px',
                    backgroundColor: '#3a3a3a',
                    border: '1px solid #5a5a5a',
                    borderRadius: '6px',
                    color: '#fff',
                    cursor: 'pointer',
                  }}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              <p
                style={{
                  fontSize: '12px',
                  color: '#888',
                  marginBottom: '0',
                  marginTop: '4px',
                }}
              >
                Passwords must match.
              </p>
            </div>

            {/* Submit button */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                marginTop: '16px',
              }}
            >
              <button
                type="submit"
                style={buttonStyle}
                disabled={loading}
              >
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default ResetPasswordPage;
