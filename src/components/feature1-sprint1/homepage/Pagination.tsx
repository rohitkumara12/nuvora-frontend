const pages = [1, 2, 3, 4, "...", 18];

function PaginationButtons() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" disabled className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-gray-400">
        Sebelumnya
      </button>
      {pages.map((page) => (
        <button key={page} type="button" disabled aria-current={page === 1 ? "page" : undefined} className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold ${page === 1 ? "bg-[#003C21] text-white" : "bg-white text-[#003C21]"}`}>
          {page}
        </button>
      ))}
      <button type="button" disabled className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-[#003C21]">
        Selanjutnya
      </button>
    </div>
  );
}

export default function Pagination() {
  return (
    <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 pb-16 lg:px-12">
      <p className="text-xs text-[#647067]">
        Menampilkan <span className="font-semibold">1–8</span> dari{" "}
        <span className="font-semibold">142</span> produk segar
      </p>
      <PaginationButtons />
    </div>
  );
}