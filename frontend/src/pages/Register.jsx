// Dummy register forwarding
import { Navigate } from 'react-router-dom';
export default function Register() {
  return <Navigate to="/auth/login" replace />;
}
