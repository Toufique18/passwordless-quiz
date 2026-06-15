import Link from 'next/link';

export default function QuizzesPage() {
    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-4">My Quizzes</h1>
            <p className="mb-4">You don't have any quizzes yet.</p>
            <div className="flex gap-3">
                <Link href="/quiz/new" className="btn-primary">Start a new quiz</Link>
                <Link href="/dashboard" className="btn-secondary">Go to dashboard</Link>
            </div>
        </div>
    );
}
