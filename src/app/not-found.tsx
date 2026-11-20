import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-[36rem] py-16 text-center">
      <h1 className="text-2xl font-bold">Siden findes ikke</h1>
      <p className="mt-3 text-lg text-muted">Adressen er forkert, eller siden er flyttet.</p>
      <p className="mt-6"><Link href="/" className="inline-flex min-h-11 items-center">Gå til forsiden</Link></p>
    </div>
  );
}
