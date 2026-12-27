import SidePanel from './SidePanel';
import SignupForm from './SignupForm';

export default function App() {
    return (
        <main className="card" aria-label="회원가입">
            <SidePanel />
            <SignupForm />
        </main>
    );
}