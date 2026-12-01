import { Pagination } from "./pagination";

export function PaginationDemo() {
  return (
    <div className="flex flex-col items-start gap-4">
      <Pagination page={1} pageCount={5} hrefFor={(page) => `?page=${page}`} />
      <Pagination page={7} pageCount={24} hrefFor={(page) => `?page=${page}`} />
      <Pagination page={24} pageCount={24} hrefFor={(page) => `?page=${page}`} />
    </div>
  );
}
