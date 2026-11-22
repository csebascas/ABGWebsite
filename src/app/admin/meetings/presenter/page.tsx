import Presenter from "./Presenter";
export default async function PresenterPage({
  searchParams,
}: {
  searchParams: Promise<{ meeting?: string }>;
}) {
  const { meeting } = await searchParams;
  return <Presenter initialId={meeting || ""} />;
}
