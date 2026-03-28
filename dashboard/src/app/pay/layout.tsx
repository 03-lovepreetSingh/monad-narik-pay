export default function PayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {children}
      </div>
      <div className="mt-8 text-center">
        <p className="text-slate-500 text-sm">Powered by <span className="text-slate-200 font-bold">NarikPay</span></p>
      </div>
    </div>
  );
}
