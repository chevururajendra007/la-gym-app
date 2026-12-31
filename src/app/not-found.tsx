import Link from "next/link";

export default function NotFound() {
  return (
    <main className="gym-bg grid min-h-screen place-items-center px-4">
      <div className="text-center">
        <p className="text-gold">La Gym</p>
        <h1 className="text-4xl font-extrabold">That page is not here.</h1>
        <Link className="btn btn-gold mt-4" href="/">Go home</Link>
      </div>
    </main>
  );
}
