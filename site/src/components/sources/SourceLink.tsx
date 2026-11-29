// The one labelled link from an item to where its document can be read. The site's name is
// taken from the address itself, so links to different holders can be told apart.
export function SourceLink({ href }: { href: string }) {
  let host = "";
  try {
    host = new URL(href).host;
  } catch {
    host = "";
  }
  return (
    <a href={href} data-source-link className="source-link target">
      <span>Original source</span>
      {host && (
        <>
          {" "}
          <span className="source-link__host">{host}</span>
        </>
      )}
    </a>
  );
}
