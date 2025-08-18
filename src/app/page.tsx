import Link from "next/link";

export default function Home() {
  return (
    <section className="grid gap-8 md:grid-cols-2 items-center">
      <div>
        <h1 className="text-4xl md:text-5xl font-bold text-brand-primary leading-tight">
          Learn together, stay connected.
        </h1>
        <p className="mt-4 text-gray-700">
          A minimal, fast LMS with a built-in social feed for real-time collaboration.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/dashboard" className="btn btn-primary">Go to Dashboard</Link>
          <Link href="/courses" className="btn btn-secondary">Browse Courses</Link>
        </div>
      </div>
      <div className="card p-6">
        <ul className="space-y-3 text-sm">
          <li>✓ Courses, Enrollments, Assignments, Submissions</li>
          <li>✓ Posts & Comments per course</li>
          <li>✓ Role-based access: Admin / Teacher / Student</li>
          <li>✓ Smooth CRUD, clean UI, free hosting</li>
        </ul>
      </div>
    </section>
  );
}
