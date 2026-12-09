
import { useAuth } from "../hooks/useAuth";

export default function AuthButton() {
  const { user, loading, signIn, signOut } = useAuth();

  const handleAuth = async () => {
    try {
      if (user) {
        await signOut();
      } else {
        await signIn();
      }
    } catch (error) {
      console.error("Authentication error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Authentication failed."
      );
    }
  };

  if (loading) {
    return (
      <button type="button" disabled>
        Loading...
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleAuth}
      className="auth-button"
    >
      {user ? "Sign Out" : "Continue with Google"}
    </button>
  );
}
