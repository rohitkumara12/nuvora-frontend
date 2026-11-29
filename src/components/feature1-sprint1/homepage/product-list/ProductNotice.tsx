export default function ProductNotice({ message }: { message: string }) {
  return (
    <div className="rounded-xl bg-white p-6 text-center text-sm text-[#647067]">
      {message}
    </div>
  );
}